export const routes = {
  home: "/",
  about: "/about",
  work: "/work",
  project: (slug: string) => `/work/${slug}` as const,
  blog: "/blog",
  post: (slug: string) => `/blog/${slug}` as const,
  feed: "/rss.xml",
  resume: "/resume",
  resumeFile: "/resume/download",
  contact: "/contact",
  login: "/login",
  admin: "/admin",
} as const;

/** Links to the resume on the previous site. Search engines and other sites may still use them. */
export const oldResumeLinks = ["/assets/resume.pdf", "/api/resume"] as const;

const mainNavigation = [
  { label: "Work", href: routes.work },
  { label: "About", href: routes.about },
  { label: "Blog", href: routes.blog },
  { label: "Resume", href: routes.resume },
  { label: "Contact", href: routes.contact },
] as const;

/** Next.js needs one example address per dynamic route at build time, even when there is no content yet. */
export const placeholderSlug = "nothing-here-yet";

/** Blog joins the menus once the first post is published. */
export const navigation = (hasBlog: boolean) => mainNavigation.filter(({ href }) => hasBlog || href !== routes.blog);
