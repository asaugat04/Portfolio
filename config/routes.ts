export const routes = {
  home: "/",
  about: "/about",
  work: "/work",
  project: (slug: string) => `/work/${slug}` as const,
  blog: "/blog",
  post: (slug: string) => `/blog/${slug}` as const,
  resume: "/resume",
  resumeFile: "/resume/download",
  contact: "/contact",
  login: "/login",
  admin: "/admin",
} as const;

export const mainNavigation = [
  { label: "Work", href: routes.work },
  { label: "About", href: routes.about },
  { label: "Blog", href: routes.blog },
  { label: "Resume", href: routes.resume },
  { label: "Contact", href: routes.contact },
] as const;
