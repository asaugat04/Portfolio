import sanitizeHtml from "sanitize-html";
import { slugify } from "@/lib/admin/fields";
import { imageVariant, isLibraryImage } from "@/lib/media/url";

export const plainText = (html: string) =>
  // Without the space, the last word of one paragraph joins the first word of the next.
  sanitizeHtml(html.replace(/<\/(p|h\d|li|pre|td|th|blockquote)>|<br\s*\/?>/g, "$& "), {
    allowedTags: [],
    allowedAttributes: {},
    textFilter: (text) => text.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&"),
  })
    .replace(/\s+/g, " ")
    .trim();

export const hasContent = (html: string) => /<img\s/.test(html) || plainText(html) !== "";

/** What visitors get. Only plain article markup passes, whatever was stored. */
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
      ol: ["start"],
      th: ["colspan", "rowspan"],
      td: ["colspan", "rowspan"],
    },
    allowedClasses: { code: [/^language-[\w-]+$/] },
    allowedSchemes: ["https", "http", "mailto"],
    allowedSchemesByTag: { img: ["https"] },
    allowProtocolRelative: false,
    exclusiveFilter: ({ tag, attribs, text, mediaChildren }) =>
      tag === "img" ? !isLibraryImage(attribs.src ?? "") : tag === "p" && !text.trim() && !mediaChildren.length,
    transformTags: {
      // The page title is the only h1.
      h1: "h2",
      // Links inside the site open in the same tab.
      a: (tagName, { href = "" }) => ({ tagName, attribs: { href, ...(!/^(\/(?!\/)|#)/.test(href) && { rel: "noopener noreferrer", target: "_blank" }) } }),
      img: (tagName, attribs) => ({
        tagName,
        attribs: { alt: "", ...attribs, src: imageVariant(attribs.src ?? "", "f_auto,q_auto,c_limit,w_1600"), loading: "lazy" },
      }),
    },
  });
}

/** Gives every section heading an address of its own, and lists them for the table of contents. */
export function linkHeadings(html: string) {
  const headings: { id: string; text: string }[] = [];
  // "main" is already the id of the page itself.
  const taken = new Set(["main"]);
  const linked = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, inner: string) => {
    const text = plainText(inner);
    const base = slugify(text, 60) || "section";
    let id = base;
    for (let copy = 2; taken.has(id); copy++) id = `${base}-${copy}`;
    taken.add(id);
    if (text) headings.push({ id, text });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  return { html: linked, headings };
}
