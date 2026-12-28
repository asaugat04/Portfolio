import assert from "node:assert/strict";
import { test } from "node:test";
import { buildSchema, toFormValues } from "../../lib/admin/fields";
import { contactFields, getResource, resourceKeys } from "../../lib/admin/resources";

const project = {
  title: "A", slug: "a", kind: "B", summary: "C", problem: "", role: "", highlights: [" one ", ""], outcome: "",
  technologies: [], year: "", liveUrl: "", repoUrl: "", coverUrl: "", coverAlt: "", isFeatured: false,
  seoTitle: "", seoDescription: "", isPublished: true,
};
const schema = buildSchema(getResource("projects").fields);
const accepts = (change: object) => schema.safeParse({ ...project, ...change }).success;

test("empty optional fields become null and lists are tidied", () => {
  const data = schema.parse(project) as Record<string, unknown>;
  assert.equal(data.liveUrl, null);
  assert.equal(data.year, null);
  assert.deepEqual(data.highlights, ["one"]);
});

test("a column without a field cannot be set", () => {
  assert.equal(accepts({ id: "x" }), false);
  assert.equal(accepts({ position: 5 }), false);
  assert.equal(accepts({ createdAt: "2020-01-01" }), false);
});

test("required, length and format rules hold", () => {
  assert.equal(accepts({}), true);
  assert.equal(accepts({ title: "   " }), false);
  assert.equal(accepts({ title: "x".repeat(61) }), false);
  assert.equal(accepts({ slug: "../admin" }), false);
  assert.equal(accepts({ slug: "Has Space" }), false);
  assert.equal(accepts({ liveUrl: "javascript:alert(1)" }), false);
  assert.equal(accepts({ liveUrl: "https://ok.test" }), true);
  assert.equal(accepts({ coverUrl: "https://evil.test/a.png" }), false);
  assert.equal(accepts({ coverUrl: "https://res.cloudinary.com.evil.test/a.png" }), false);
  assert.equal(accepts({ coverUrl: "https://res.cloudinary.com/x/a.png" }), true);
  assert.equal(accepts({ year: "19999" }), false);
});

test("the blog address is only a host name", () => {
  const contact = buildSchema(contactFields);
  const base = { email: "a@b.co", phone: "", location: "K", githubUrl: "", linkedinUrl: "", xUrl: "", facebookUrl: "", instagramUrl: "" };
  const ok = (hashnodeHost: string) => contact.safeParse({ ...base, hashnodeHost }).success;
  assert.equal(ok("name.hashnode.dev"), true);
  for (const bad of ["localhost", "127.0.0.1", "169.254.169.254", "a.dev/path", "a.dev:8080", "user@a.dev", "https://a.dev"]) {
    assert.equal(ok(bad), false, bad);
  }
});

test("months survive the trip to the form and back", () => {
  const fields = getResource("experience").fields;
  const values = toFormValues(fields, { startDate: new Date("2025-06-01T00:00:00Z"), endDate: null });
  assert.equal(values.startDate, "2025-06");
  assert.equal(values.endDate, "");
});

test("every resource starts with a form its own rules can read", () => {
  for (const key of resourceKeys) {
    const parsed = buildSchema(getResource(key).fields).safeParse(toFormValues(getResource(key).fields));
    const names = parsed.error?.issues.map((issue) => issue.path[0]) ?? [];
    const required = getResource(key).fields.filter((field) => field.required).map((field) => field.name);
    assert.deepEqual([...new Set(names)].sort(), [...required].sort(), key);
  }
});
