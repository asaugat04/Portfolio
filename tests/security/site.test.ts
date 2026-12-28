import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { adminNavigation } from "../../config/admin-navigation";
import { authLimits, contactLimits } from "../../config/limits";
import { allActions, base, callAction, cleanUp, cookieFrom, db, forgedCookie, freshAddress, marker, owner, signIn, startServer } from "./support";

let cookie = "";
const get = (path: string, headers: Record<string, string> = {}) => fetch(base + path, { headers, redirect: "manual" });

const project = (change: object = {}) => ({
  title: marker, slug: marker, kind: "Test", summary: "Test", problem: "", role: "", highlights: [], outcome: "",
  technologies: [], year: "", liveUrl: "", repoUrl: "", coverUrl: "", coverAlt: "", isFeatured: false,
  seoTitle: "", seoDescription: "", isPublished: false, ...change,
});
const saveProject = (values: object, id: string | null = null) =>
  callAction("saveRecord", { resource: "projects", id, values }, { headers: { cookie } });

before(async () => {
  await startServer();
  const response = await signIn(owner.password);
  assert.equal(response.status, 200, "the owner can sign in");
  cookie = cookieFrom(response);
});
after(cleanUp);

// ---------------------------------------------------------------- who gets in

test("every dashboard screen sends a signed-out visitor to the login page", async () => {
  const paths = adminNavigation.flatMap((group) => group.items.map((item) => item.href)).concat("/admin/projects/new");
  assert.ok(paths.length > 10);
  await Promise.all(paths.map(async (path) => {
    const response = await get(path);
    assert.equal(response.status, 307, path);
    assert.equal(new URL(response.headers.get("location") ?? "", base).pathname, "/login", path);
  }));
});

test("a forged session cookie shows nothing private", async () => {
  const slug = `${marker}-private`;
  const saved = await saveProject(project({ slug, title: slug }));
  assert.equal(saved.result?.ok, true);
  assert.match(await (await get("/admin/projects", { cookie })).text(), new RegExp(slug), "the owner sees it");
  assert.match(await (await get("/admin/account", { cookie })).text(), /Signed in as/, "the owner sees it");
  for (const path of ["/admin", "/admin/projects", "/admin/messages", "/admin/account", "/admin/contact-details"]) {
    const html = await (await get(path, { cookie: forgedCookie })).text();
    assert.doesNotMatch(html, new RegExp(slug), path);
    assert.doesNotMatch(html, /Signed in as|Hello, |unread message/, path);
  }
});

test("every dashboard action refuses a signed-out caller", async () => {
  const actions = allActions();
  const guarded = actions.filter((action) => action.name !== "sendMessage");
  assert.ok(guarded.length >= 14);
  for (const { name } of guarded) {
    const path = { refreshBlog: "/admin/contact-details", deleteMessage: "/admin/messages", setMessageRead: "/admin/messages", replaceResume: "/admin/resume" }[name];
    const forged = await callAction(name, null, { path, headers: { cookie: forgedCookie } });
    assert.equal(forged.result?.ok, false, `${name} with a forged cookie`);
    assert.match(forged.result?.message ?? "", /signed out/, `${name} with a forged cookie`);
    const none = await callAction(name, null, { path: "/contact" });
    assert.notEqual(none.result?.ok, true, `${name} through a public page`);
  }
});

test("nobody can register", async () => {
  const before = await db.user.count();
  const response = await fetch(`${base}/api/auth/sign-up/email`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: base, "x-forwarded-for": freshAddress() },
    body: JSON.stringify({ email: `${marker}@example.com`, password: "a-long-password-1", name: "x" }),
  });
  assert.ok(response.status >= 400, String(response.status));
  assert.equal(await db.user.count(), before);
});

test("password guessing is stopped, even with the right password", async () => {
  const address = freshAddress();
  for (let attempt = 0; attempt < authLimits.signIn.max; attempt++) assert.equal((await signIn("wrong-password-1", address)).status, 401);
  assert.equal((await signIn("wrong-password-1", address)).status, 429);
  assert.equal((await signIn(owner.password, address)).status, 429);
});

test("a wrong email and a wrong password get the same answer", async () => {
  const attempt = async (email: string) => {
    const response = await fetch(`${base}/api/auth/sign-in/email`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: base, "x-forwarded-for": freshAddress() },
      body: JSON.stringify({ email, password: "wrong-password-1" }),
    });
    return [response.status, await response.text()];
  };
  assert.deepEqual(await attempt(owner.email), await attempt("nobody@example.com"));
});

test("the session cookie is hidden from scripts, and dies on sign out", async () => {
  const response = await signIn(owner.password);
  const header = response.headers.getSetCookie().find((value) => value.includes("session_token")) ?? "";
  assert.match(header, /HttpOnly/i);
  assert.match(header, /SameSite=Lax/i);
  const session = { cookie: cookieFrom(response) };
  assert.match(await (await callAction("saveProfile", {}, { headers: session })).text, /marked fields/);
  await fetch(`${base}/api/auth/sign-out`, { method: "POST", headers: { ...session, origin: base, "content-type": "application/json" }, body: "{}" });
  assert.match((await callAction("saveProfile", {}, { headers: session })).result?.message ?? "", /signed out/);
});

test("another website cannot act as the owner", async () => {
  const evil = "https://evil.example";
  assert.equal((await signIn(owner.password, freshAddress(), evil)).status, 403);
  const slug = `${marker}-csrf`;
  const answer = await callAction("saveRecord", { resource: "projects", id: null, values: project({ slug }) }, { headers: { cookie, origin: evil } });
  assert.notEqual(answer.result?.ok, true);
  assert.equal(await db.project.count({ where: { slug } }), 0);
});

// ---------------------------------------------------------------- what gets in

test("an edit shows on the public site at once, a draft does not", async () => {
  const slug = `${marker}-live`;
  const created = await saveProject(project({ slug, title: "Zz Draft" }));
  const id = (created.result?.data as unknown as { id: string }).id;
  assert.equal((await get(`/work/${slug}`)).status, 404);
  assert.doesNotMatch(await (await get("/work")).text(), /Zz Draft/);

  assert.equal((await saveProject(project({ slug, title: "Zz Live", isPublished: true }), id)).result?.ok, true);
  assert.equal((await get(`/work/${slug}`)).status, 200);
  assert.match(await (await get("/work")).text(), /Zz Live/);
  assert.match(await (await get("/sitemap.xml")).text(), new RegExp(slug));

  await callAction("deleteRecord", { resource: "projects", id }, { headers: { cookie } });
  assert.equal((await get(`/work/${slug}`)).status, 404);
  assert.doesNotMatch(await (await get("/sitemap.xml")).text(), new RegExp(slug));
});

test("text that looks like code stays text", async () => {
  const slug = `${marker}-xss`;
  const attack = '</script><script>window.pwned=1</script><img src=x onerror="window.pwned=1">';
  const saved = await saveProject(project({ slug, title: attack.slice(0, 60), summary: attack, problem: attack, seoTitle: "", isPublished: true }));
  assert.equal(saved.result?.ok, true);
  for (const path of [`/work/${slug}`, "/work", "/sitemap.xml"]) {
    const html = await (await get(path)).text();
    assert.ok(!html.includes("<script>window.pwned"), path);
    assert.ok(!html.includes("<img src=x"), path);
  }
});

test("fields that are not on the form are refused", async () => {
  const slug = `${marker}-extra`;
  for (const extra of [{ id: "chosen" }, { position: -99 }, { liveUrl: "javascript:alert(1)" }]) {
    assert.equal((await saveProject(project({ slug, ...extra }))).result?.ok, false, JSON.stringify(extra));
  }
  assert.equal((await callAction("deleteRecord", { resource: "user", id: "x" }, { headers: { cookie } })).result?.ok, false);
  assert.equal(await db.project.count({ where: { slug } }), 0);
});

test("uploads only accept the promised file types, in the promised folder", async () => {
  const ticket = await callAction("prepareUpload", "image", { headers: { cookie } });
  const { url, fields } = ticket.result?.data as unknown as { url: string; fields: Record<string, string> };
  const upload = async (change: Record<string, string>, type: string, content: string) => {
    const body = new FormData();
    for (const [name, value] of Object.entries({ ...fields, ...change })) body.append(name, String(value));
    body.append("file", new Blob([content], { type }), "file");
    return (await fetch(url, { method: "POST", body })).status;
  };
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"><script>alert(1)</script></svg>';
  assert.ok((await upload({}, "image/svg+xml", svg)) >= 400, "svg");
  assert.ok((await upload({}, "text/html", "<script>alert(1)</script>")) >= 400, "html");
  assert.equal(await upload({ folder: "elsewhere" }, "image/svg+xml", svg), 401, "another folder");
  assert.equal(await upload({ allowed_formats: "svg" }, "image/svg+xml", svg), 401, "another format");
  assert.ok(!JSON.stringify(ticket.result).includes(process.env.CLOUDINARY_API_SECRET ?? "?"));

  for (const publicId of ["someone-else/a", "portfolio/document/x", "portfolio/image/not-there"]) {
    assert.equal((await callAction("registerImage", { publicId, name: "x" }, { headers: { cookie } })).result?.ok, false, publicId);
  }
});

// ---------------------------------------------------------------- contact form

const letter = (change: object = {}) => ({ name: `${marker} visitor`, email: "visitor@example.com", subject: "", body: "A message long enough.", website: "", ...change });
const send = (values: object, address: string) =>
  callAction("sendMessage", values, { path: "/contact", headers: { "x-real-ip": address, "x-forwarded-for": address } });

test("the contact form stops a flood, even when it arrives all at once", async () => {
  const address = freshAddress();
  const name = `${marker} flood`;
  const answers = await Promise.all(Array.from({ length: contactLimits.max + 4 }, () => send(letter({ name }), address)));
  assert.equal(answers.filter((answer) => answer.result?.ok).length, contactLimits.max);
  assert.equal(await db.message.count({ where: { name } }), contactLimits.max);
});

test("the contact form drops robots and bad input", async () => {
  const address = freshAddress();
  const name = `${marker} robot`;
  assert.equal((await send(letter({ name, website: "https://spam.example" }), address)).result?.ok, true);
  assert.equal((await send(letter({ name: `${name}\r\nBcc: all@example.com` }), address)).result?.ok, false);
  assert.equal((await send(letter({ name, email: "not-an-email" }), address)).result?.ok, false);
  assert.equal((await send(letter({ name, body: "x".repeat(contactLimits.body.max + 1) }), address)).result?.ok, false);
  assert.equal(await db.message.count({ where: { name: { startsWith: name } } }), 0);
});

// ---------------------------------------------------------------- what gets out

test("every page carries the security headers", async () => {
  for (const path of ["/", "/contact", "/login", "/work/not-a-project", "/api/auth/ok"]) {
    const { headers } = await get(path);
    assert.match(headers.get("content-security-policy") ?? "", /default-src 'self'.*object-src 'none'.*frame-ancestors 'none'/, path);
    assert.doesNotMatch(headers.get("content-security-policy") ?? "", /unsafe-eval/, path);
    assert.match(headers.get("strict-transport-security") ?? "", /max-age=63072000/, path);
    assert.equal(headers.get("x-content-type-options"), "nosniff", path);
    assert.equal(headers.get("x-frame-options"), "DENY", path);
    assert.equal(headers.get("x-powered-by"), null, path);
  }
});

test("no secret is in the files sent to browsers", () => {
  const secrets = ["DATABASE_URL", "DATABASE_URL_UNPOOLED", "CLOUDINARY_API_SECRET", "BETTER_AUTH_SECRET", "RESEND_API_KEY", "ADMIN_PASSWORD"]
    .map((name) => [name, process.env[name]] as const)
    .filter((entry): entry is [string, string] => Boolean(entry[1]));
  assert.ok(secrets.length >= 5);
  const files = readdirSync(".next/static", { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile());
  assert.ok(files.length > 10);
  for (const file of files) {
    const content = readFileSync(join(file.parentPath, file.name), "utf8");
    for (const [name, value] of secrets) assert.ok(!content.includes(value), `${name} is in ${file.name}`);
  }
});

test("the dashboard is kept out of search engines", async () => {
  assert.match(await (await get("/login")).text(), /<meta name="robots" content="noindex, nofollow"/);
  assert.match(await (await get("/robots.txt")).text(), /Disallow: \/admin/);
});
