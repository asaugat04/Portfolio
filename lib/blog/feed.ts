import { XMLParser } from "fast-xml-parser";
import sanitizeHtml from "sanitize-html";

export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  url: string;
  publishedAt: string;
  coverUrl: string | null;
  tags: string[];
  minutes: number;
  html: string;
};

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@",
  processEntities: true,
  parseTagValue: false,
  isArray: (name) => name === "item" || name === "category",
});

const text = (value: unknown): string =>
  typeof value === "string" ? value : value && typeof value === "object" && "#text" in value ? String(value["#text"]) : "";

const plain = (html: string) =>
  sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, " ").trim();

const imageHost = "cdn.hashnode.com";

/** The feed is somebody else's HTML. Only plain article markup gets through. */
export function cleanPostHtml(html: string) {
  return sanitizeHtml(html, {
    allowedTags: [
      "p", "br", "hr", "h2", "h3", "h4", "h5", "ul", "ol", "li", "blockquote", "pre", "code", "strong", "em",
      "b", "i", "s", "a", "img", "figure", "figcaption", "table", "thead", "tbody", "tr", "th", "td",
    ],
    allowedAttributes: {
      a: ["href", "rel", "target"],
      img: ["src", "alt", "width", "height", "loading"],
      code: ["class"],
      th: ["colspan", "rowspan"],
      td: ["colspan", "rowspan"],
    },
    allowedClasses: { code: [/^lang(uage)?-[\w-]+$/] },
    allowedSchemes: ["https", "http", "mailto"],
    allowedSchemesByTag: { img: ["https"] },
    allowProtocolRelative: false,
    exclusiveFilter: (frame) => {
      if (frame.tag !== "img") return false;
      return !URL.canParse(frame.attribs.src ?? "") || new URL(frame.attribs.src).hostname !== imageHost;
    },
    transformTags: {
      // The page title is the only h1.
      h1: "h2",
      a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer", target: "_blank" }),
      img: sanitizeHtml.simpleTransform("img", { loading: "lazy" }),
    },
  });
}

export function parseFeed(xml: string): Post[] {
  const items: Record<string, unknown>[] = parser.parse(xml)?.rss?.channel?.item ?? [];
  return items.flatMap((item) => {
    const url = text(item.link);
    const title = plain(text(item.title));
    const published = new Date(text(item.pubDate));
    if (!URL.canParse(url) || !title || Number.isNaN(published.getTime())) return [];

    const slug = new URL(url).pathname.replace(/^\/+|\/+$/g, "");
    if (!/^[\w-]+$/.test(slug)) return [];

    const html = cleanPostHtml(text(item["content:encoded"]));
    const words = plain(html).split(" ").length;
    const enclosure = item.enclosure as Record<string, string> | undefined;
    const cover = enclosure?.["@url"] ?? "";

    return [
      {
        slug,
        title,
        excerpt: plain(text(item.description)).slice(0, 220),
        url: new URL(url).protocol === "https:" ? url : `https://${new URL(url).host}/${slug}`,
        publishedAt: published.toISOString(),
        coverUrl: URL.canParse(cover) && new URL(cover).hostname === imageHost ? cover : null,
        tags: ((item.category as unknown[]) ?? []).map(text).filter(Boolean).slice(0, 5),
        minutes: Math.max(1, Math.round(words / 220)),
        html,
      },
    ];
  });
}
