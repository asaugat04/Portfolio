import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import type { Inputs } from "./record-form";

/** Roughly where Google cuts a result off. */
const cut = (text: string, length: number) => (text.length > length ? `${text.slice(0, length).trimEnd()}…` : text);

/** How the post may look as a search result. */
export function SearchPreview({ inputs }: { inputs: Inputs }) {
  const pick = (...names: string[]) => names.map((name) => String(inputs[name] ?? "").trim()).find(Boolean);
  const address = `${new URL(siteConfig.url).host}${routes.post(pick("slug") ?? "your-post")}`;
  return (
    <div className="rounded-key border border-line p-5">
      <h3 className="text-small text-mute">How it may look in search</h3>
      <p className="mt-3 truncate text-small">{address}</p>
      <p className="mt-1 text-lead font-semibold">{cut(pick("seoTitle", "title") ?? "Your title", 60)}</p>
      <p className="mt-1 text-small text-mute">{cut(pick("seoDescription", "excerpt") ?? "The first lines of the post show here until you write a summary.", 160)}</p>
    </div>
  );
}
