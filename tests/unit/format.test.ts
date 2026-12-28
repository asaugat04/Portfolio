import assert from "node:assert/strict";
import { test } from "node:test";
import { splitOpening } from "../../lib/format";

test("a short first sentence becomes the opening", () => {
  assert.deepEqual(splitOpening("I started by teaching. In 2022 I taught C++."), { opening: "I started by teaching.", rest: "In 2022 I taught C++." });
  assert.deepEqual(splitOpening("Hello there!"), { opening: "Hello there!", rest: "" });
});

test("a dot inside a word does not end the sentence", () => {
  assert.equal(splitOpening("I build with Next.js every day. And more.").opening, "I build with Next.js every day.");
});

test("a long first sentence, or none, leaves the text whole", () => {
  for (const text of [`${"word ".repeat(30)}end. Next.`, "no full stop here", ""]) assert.deepEqual(splitOpening(text), { opening: null, rest: text });
});
