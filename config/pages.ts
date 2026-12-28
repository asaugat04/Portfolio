import { routes } from "./routes";

/** Every public page with settings in the dashboard. The text here is used until it is edited there. */
export const seoPages = {
  home: {
    label: "Home",
    path: routes.home,
    title: "Saugat Adhikari, Software Engineer in Kathmandu",
    description:
      "Software engineer in Kathmandu building fast, accessible web products with React, Next.js, TypeScript and NestJS.",
  },
  about: {
    label: "About",
    path: routes.about,
    title: "About",
    description:
      "How Saugat Adhikari went from teaching C++ to leading a learning platform: experience, education, skills and certifications.",
  },
  work: {
    label: "Work",
    path: routes.work,
    title: "Work",
    description:
      "Recruitment, healthcare, education, restaurant and e-commerce products Saugat Adhikari has built, and the part he played in each.",
  },
  blog: {
    label: "Blog",
    path: routes.blog,
    title: "Blog",
    description: "Notes by Saugat Adhikari on React, Next.js, TypeScript and shipping web products.",
  },
  resume: {
    label: "Resume",
    path: routes.resume,
    title: "Resume",
    description: "The resume of Saugat Adhikari, software engineer. Read it here or download the PDF.",
  },
  contact: {
    label: "Contact",
    path: routes.contact,
    title: "Contact",
    description: "Write to Saugat Adhikari about a role, a project or a question.",
  },
} as const;

export type SeoPageKey = keyof typeof seoPages;
export const seoPageKeys = Object.keys(seoPages) as SeoPageKey[];
