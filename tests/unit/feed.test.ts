import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanPostHtml, parseFeed } from "../../lib/blog/feed";

const item = (body: string, extra = "") => `<?xml version="1.0"?><rss><channel><item><title><![CDATA[Hello & <b>bye</b>]]></title>
<link>https://me.hashnode.dev/hello-post</link><pubDate>Mon, 18 May 2026 08:10:49 GMT</pubDate><description><![CDATA[Short]]></description>${extra}
<content:encoded><![CDATA[${body}]]></content:encoded></item></channel></rss>`;

test("article markup survives", () => {
  const html = cleanPostHtml('<h1>Title</h1><p>Hi <strong>you</strong></p><pre><code class="language-ts">let a</code></pre>');
  assert.equal(html, '<h2>Title</h2><p>Hi <strong>you</strong></p><pre><code class="language-ts">let a</code></pre>');
});

for (const [name, attack] of Object.entries({
  "script tag": "<script>alert(1)</script>",
  "event handler": '<img src="https://cdn.hashnode.com/a.png" onerror="alert(1)">',
  "javascript link": '<a href="javascript:alert(1)">x</a>',
  "encoded javascript link": '<a href="java&#x0A;script:alert(1)">x</a>',
  "svg payload": "<svg onload=alert(1)><circle/></svg>",
  iframe: '<iframe src="https://evil.test"></iframe>',
  "style tag": "<style>body{display:none}</style>",
  form: '<form action="https://evil.test"><input name="password"></form>',
  "data image": '<img src="data:text/html,<script>alert(1)</script>">',
  "tracking image": '<img src="https://evil.test/pixel.png">',
  "math payload": "<math><mtext><style><img src=x onerror=alert(1)></style></mtext></math>",
})) {
  test(`removes ${name}`, () => {
    const [post] = parseFeed(item(`<p>Safe</p>${attack}`));
    assert.match(post.html, /<p>Safe<\/p>/);
    assert.doesNotMatch(post.html, /<script|onerror|onload|javascript:|<iframe|<style|<form|<input|<svg|evil\.test|data:/i);
  });
}

test("reads the fields the site shows", () => {
  const [post] = parseFeed(item("<p>Body</p>", '<enclosure url="https://cdn.hashnode.com/c.png"/><category>React</category>'));
  assert.deepEqual(
    { ...post, html: undefined },
    {
      slug: "hello-post", title: "Hello &amp; bye", excerpt: "Short", url: "https://me.hashnode.dev/hello-post",
      publishedAt: "2026-05-18T08:10:49.000Z", coverUrl: "https://cdn.hashnode.com/c.png", tags: ["React"], minutes: 1, html: undefined,
    },
  );
});

test("skips broken entries and odd addresses instead of failing", () => {
  assert.deepEqual(parseFeed("<rss><channel></channel></rss>"), []);
  assert.deepEqual(parseFeed(item("x").replace("https://me.hashnode.dev/hello-post", "https://me.hashnode.dev/a/../../b?x")).map((post) => post.slug), ["b"]);
  assert.deepEqual(parseFeed(item("x").replace("https://me.hashnode.dev/hello-post", "javascript:alert(1)")), []);
  assert.deepEqual(parseFeed(item("x").replace("Mon, 18 May 2026 08:10:49 GMT", "soon")), []);
});
