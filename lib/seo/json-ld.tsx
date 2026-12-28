import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import type { Post } from "@/lib/blog/queries";
import { postShareImage } from "@/lib/seo/metadata";
import type { Education, Experience, Profile, Project, Skill } from "@/lib/content/queries";

const personId = `${siteConfig.url}/#person`;
const siteId = `${siteConfig.url}/#website`;

/** `<` is escaped so stored text can never close the script tag. */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export const socialLinks = (profile: Profile) =>
  [
    { label: "GitHub", href: profile.githubUrl },
    { label: "LinkedIn", href: profile.linkedinUrl },
    { label: "X", href: profile.xUrl },
    { label: "Facebook", href: profile.facebookUrl },
    { label: "Instagram", href: profile.instagramUrl },
  ].filter((link): link is { label: string; href: string } => Boolean(link.href));

export function personGraph(profile: Profile, extra?: { experience?: Experience[]; education?: Education[]; skills?: Skill[] }) {
  const current = extra?.experience?.find((job) => !job.endDate);
  return {
    "@type": "Person",
    "@id": personId,
    name: profile.name,
    url: siteConfig.url,
    jobTitle: profile.role,
    description: profile.intro,
    email: `mailto:${profile.email}`,
    ...(profile.photoUrl && { image: profile.photoUrl }),
    address: { "@type": "PostalAddress", addressLocality: profile.location },
    sameAs: socialLinks(profile).map((link) => link.href),
    ...(current && { worksFor: { "@type": "Organization", name: current.company, ...(current.companyUrl && { url: current.companyUrl }) } }),
    ...(extra?.education?.length && {
      alumniOf: extra.education.map((school) => ({ "@type": "EducationalOrganization", name: school.institution })),
    }),
    ...(extra?.skills?.length && { knowsAbout: extra.skills.map((skill) => skill.name) }),
  };
}

export const homeGraph = (profile: Profile, skills: Skill[]) => ({
  "@graph": [
    { "@type": "WebSite", "@id": siteId, url: siteConfig.url, name: profile.name, inLanguage: siteConfig.language, publisher: { "@id": personId } },
    personGraph(profile, { skills }),
  ],
});

const breadcrumb = (items: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.name,
    item: `${siteConfig.url}${item.path}`,
  })),
});

export const projectGraph = (project: Project) => ({
  "@graph": [
    {
      "@type": "CreativeWork",
      name: project.title,
      headline: project.title,
      description: project.summary,
      url: `${siteConfig.url}${routes.project(project.slug)}`,
      creator: { "@id": personId },
      keywords: project.technologies.join(", "),
      ...(project.coverUrl && { image: project.coverUrl }),
      ...(project.year && { dateCreated: String(project.year) }),
    },
    breadcrumb([
      { name: "Work", path: routes.work },
      { name: project.title, path: routes.project(project.slug) },
    ]),
  ],
});

/** Work and Blog: a named list of links, in the order the page shows them. */
export const listGraph = (type: "CollectionPage" | "Blog", name: string, path: string, items: { name: string; path: string }[]) => ({
  "@graph": [
    {
      "@type": type,
      name,
      url: `${siteConfig.url}${path}`,
      isPartOf: { "@id": siteId },
      author: { "@id": personId },
      ...(items.length > 0 && {
        mainEntity: {
          "@type": "ItemList",
          itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, url: `${siteConfig.url}${item.path}` })),
        },
      }),
    },
    breadcrumb([{ name, path }]),
  ],
});

export const resumeGraph = (profile: Profile, extra: Parameters<typeof personGraph>[1]) => ({
  "@type": "ProfilePage",
  url: `${siteConfig.url}${routes.resume}`,
  mainEntity: personGraph(profile, extra),
});

export const postGraph = (post: Post, profile: Profile) => ({
  "@graph": [
    {
      "@type": "BlogPosting",
      headline: post.title,
      description: post.seoDescription ?? post.excerpt,
      datePublished: post.publishedAt.toISOString(),
      dateModified: post.updatedAt.toISOString(),
      mainEntityOfPage: post.canonical,
      url: post.canonical,
      isPartOf: { "@id": siteId },
      inLanguage: siteConfig.language,
      wordCount: post.words,
      ...(post.tags.length > 0 && { keywords: post.tags.join(", ") }),
      author: { "@type": "Person", "@id": personId, name: profile.name, url: siteConfig.url },
      publisher: { "@id": personId },
      image: postShareImage(post),
    },
    breadcrumb([
      { name: "Blog", path: routes.blog },
      { name: post.title, path: routes.post(post.slug) },
    ]),
  ],
});
