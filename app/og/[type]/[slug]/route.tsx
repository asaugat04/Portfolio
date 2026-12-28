import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife, cacheTag } from "next/cache";
import { ImageResponse } from "next/og";
import { cacheTags } from "@/config/cache";
import { seoPages, type SeoPageKey } from "@/config/pages";
import { siteConfig, themeConfig } from "@/config/site";
import { getPost } from "@/lib/blog/queries";
import { getProfile, getProject } from "@/lib/content/queries";

const size = { width: 1200, height: 630 };
const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file));

/** Only known pages get an image. Text from the address is never drawn. */
async function getText(type: string, slug: string) {
  const profile = await getProfile();
  if (type === "page" && Object.hasOwn(seoPages, slug)) {
    return slug === "home"
      ? { title: profile.name, line: profile.role }
      : { title: seoPages[slug as SeoPageKey].label, line: profile.name };
  }
  if (type === "project") {
    const project = await getProject(slug);
    return project && { title: project.title, line: `${project.kind} by ${profile.name}` };
  }
  if (type === "post") {
    const post = await getPost(slug);
    return post && { title: post.title, line: profile.name };
  }
  return null;
}

async function renderImage(type: string, slug: string) {
  "use cache";
  cacheLife("max");
  cacheTag(cacheTags.content, cacheTags.blog);
  const text = await getText(type, slug);
  if (!text) return null;
  const [display, body] = await Promise.all([font("funnel-display-800.ttf"), font("funnel-sans-500.ttf")]);
  const titleSize = text.title.length > 60 ? 60 : text.title.length > 28 ? 80 : 116;
  const image = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: themeConfig.colors.dark, color: "#ffffff" }}>
        <div style={{ display: "flex", gap: 18 }}>
          {["#303030", siteConfig.brandColor, "#303030"].map((cap, index) => (
            <div key={index} style={{ display: "flex", width: 92, height: 88, borderRadius: 16, background: index === 1 ? "#a87f00" : "#1a1a1a", padding: "5px 9px 18px" }}>
              <div style={{ width: "100%", height: "100%", borderRadius: 11, background: cap }} />
            </div>
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontFamily: "Display", fontSize: titleSize, lineHeight: 1, letterSpacing: "-0.035em" }}>{text.title}</div>
          <div style={{ fontFamily: "Body", fontSize: 38, color: siteConfig.brandColor }}>{text.line}</div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Display", data: display, weight: 800 }, { name: "Body", data: body, weight: 500 }] },
  );
  return new Uint8Array(await image.arrayBuffer());
}

export async function GET(_request: Request, { params }: RouteContext<"/og/[type]/[slug]">) {
  const { type, slug } = await params;
  const png = await renderImage(type, slug);
  if (!png) return new Response("Not found", { status: 404 });
  return new Response(png, {
    headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  });
}
