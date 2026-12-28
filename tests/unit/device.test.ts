import assert from "node:assert/strict";
import { test } from "node:test";
import { buildDeviceKeys } from "../../lib/content/device";

const skill = (name: string, onDevice = true) => ({ name, onDevice, keyLabel: null });

test("keys match projects however the technology was typed", () => {
  const projects = [
    { slug: "a", title: "A", technologies: ["React.js", "NestJS"] },
    { slug: "b", title: "B", technologies: ["react", "React Native", "C"] },
  ];
  const slugs = (name: string) => buildDeviceKeys([skill(name)], projects)[0].projects.map((project) => project.slug);
  assert.deepEqual(slugs("React"), ["a", "b"]);
  assert.deepEqual(slugs("Nest.js"), ["a"]);
  assert.deepEqual(slugs("C++"), []);
  assert.deepEqual(slugs("C"), ["b"]);
});

test("the device never gets more keys than it has sockets", () => {
  const keys = buildDeviceKeys(Array.from({ length: 14 }, (_, index) => skill(`Skill ${index}`)), []);
  assert.equal(keys.length, 9);
  assert.deepEqual(buildDeviceKeys([skill("React", false)], []), []);
});
