import { blogLimits } from "@/config/limits";
import type { Field } from "./fields";

export const skillGroups = ["Languages", "Frontend", "Backend", "Database", "Tools", "Ways of working"] as const;

const published: Field = {
  name: "isPublished",
  label: "Show on the site",
  type: "switch",
  defaultOn: true,
  help: "Turn off to keep it as a draft.",
};

type Resource = {
  label: string;
  singular: string;
  description: string;
  titleField: string;
  detailField: string;
  /** Newest first by this date, instead of an order set by hand. */
  dateField?: string;
  fields: readonly Field[];
};

/** Everything that is a list. Adding an entry here gives it a screen, a form, validation and ordering. */
export const resources = {
  projects: {
    label: "Projects",
    singular: "project",
    description: "Each project gets its own page under Work.",
    titleField: "title",
    detailField: "kind",
    fields: [
      { name: "title", label: "Title", type: "text", max: 60, required: true },
      { name: "slug", label: "Page address", type: "slug", max: 60, required: true, help: "The last part of the link: /work/your-project. Changing it later breaks links people already have." },
      { name: "kind", label: "What it is", type: "text", max: 60, required: true, help: "Like “Recruitment platform”." },
      { name: "summary", label: "Summary", type: "textarea", max: 240, required: true },
      { name: "problem", label: "The problem", type: "textarea", max: 900 },
      { name: "role", label: "Your part", type: "textarea", max: 400 },
      { name: "highlights", label: "What you built", type: "list", style: "lines", max: 240, maxItems: 10, help: "One per line." },
      { name: "outcome", label: "What came of it", type: "textarea", max: 600 },
      { name: "technologies", label: "Built with", type: "list", style: "tags", max: 30, maxItems: 14, help: "Separate with commas." },
      { name: "year", label: "Year", type: "number", min: 2000, max: 2100 },
      { name: "liveUrl", label: "Live address", type: "url" },
      { name: "repoUrl", label: "Code address", type: "url" },
      { name: "coverUrl", label: "Cover image", type: "image", help: "Landscape, at least 1600 pixels wide." },
      { name: "coverAlt", label: "Describe the cover", type: "text", max: 160, help: "Read aloud to people who cannot see it." },
      { name: "isFeatured", label: "Feature on the home page", type: "switch" },
      { name: "seoTitle", label: "Search title", type: "text", max: 70, help: "Leave empty to use the project title." },
      { name: "seoDescription", label: "Search description", type: "textarea", max: 170, help: "Leave empty to use the summary." },
      published,
    ],
  },
  posts: {
    label: "Blog",
    singular: "post",
    description: "Newest first. A draft is only visible here.",
    titleField: "title",
    detailField: "excerpt",
    dateField: "publishedAt",
    fields: [
      { name: "title", label: "Title", type: "text", max: 120, required: true, isWide: true },
      { name: "excerpt", label: "Summary", type: "textarea", max: 300, help: "Shown under the title in the list of posts. Leave empty to use the first lines." },
      { name: "body", label: "Post", type: "richtext", max: blogLimits.body },
      { name: "coverUrl", label: "Cover image", type: "image", help: "Landscape, best at 1600 by 840 pixels.", group: "Publishing" },
      { name: "coverAlt", label: "Describe the cover", type: "text", max: 160, help: "Read aloud to people who cannot see it. Leave empty if it is only decoration.", group: "Publishing" },
      { name: "slug", label: "Page address", type: "slug", max: 100, from: "title", required: true, help: "The last part of the link: /blog/your-post. If you change it later, the old link still works.", group: "Publishing" },
      { name: "publishedAt", label: "Published on", type: "date", help: "Leave empty to use the day you publish it.", group: "Publishing" },
      { name: "tags", label: "Tags", type: "list", style: "tags", max: 30, maxItems: 5, help: "Up to five, separated with commas. For search engines and feed readers.", group: "Publishing" },
      { name: "isPublished", label: "Publish on the site", type: "switch", help: "Turn off to keep it as a draft.", group: "Publishing" },
      { name: "seoTitle", label: "Search title", type: "text", max: 70, help: "Leave empty to use the title.", group: "Search and sharing" },
      { name: "canonicalUrl", label: "Original address", type: "url", help: "Only if the post was published somewhere else first. Search engines will then show that page.", group: "Search and sharing" },
      { name: "seoDescription", label: "Search description", type: "textarea", max: 170, help: "Leave empty to use the summary.", group: "Search and sharing" },
      { name: "shareImageUrl", label: "Share image", type: "image", help: "1200 by 630 pixels. Leave empty to use the cover, or a generated image if there is no cover.", group: "Search and sharing" },
    ],
  },
  experience: {
    label: "Experience",
    singular: "job",
    description: "Shown on the mountain on the home page, on About and on Resume.",
    titleField: "role",
    detailField: "company",
    fields: [
      { name: "role", label: "Role", type: "text", max: 80, required: true },
      { name: "company", label: "Company", type: "text", max: 80, required: true },
      { name: "companyUrl", label: "Company website", type: "url" },
      { name: "location", label: "Location", type: "text", max: 80 },
      { name: "startDate", label: "Started", type: "month", required: true },
      { name: "endDate", label: "Ended", type: "month", help: "Leave empty if you still work here. The job then stands on the summit of the mountain." },
      { name: "summary", label: "Summary", type: "textarea", max: 400, required: true },
      { name: "highlights", label: "What you did", type: "list", style: "lines", max: 320, maxItems: 10, help: "One per line." },
      { name: "technologies", label: "Worked with", type: "list", style: "tags", max: 30, maxItems: 16, help: "Separate with commas." },
      published,
    ],
  },
  education: {
    label: "Education",
    singular: "entry",
    description: "Shown on About and Resume.",
    titleField: "degree",
    detailField: "institution",
    fields: [
      { name: "degree", label: "Degree", type: "text", max: 120, required: true },
      { name: "institution", label: "School", type: "text", max: 120, required: true },
      { name: "location", label: "Location", type: "text", max: 80 },
      { name: "startDate", label: "Started", type: "month" },
      { name: "endDate", label: "Finished", type: "month" },
      { name: "description", label: "Notes", type: "textarea", max: 400 },
      published,
    ],
  },
  skills: {
    label: "Skills",
    singular: "skill",
    description: "Shown in groups on About and Resume.",
    titleField: "name",
    detailField: "group",
    fields: [
      { name: "name", label: "Name", type: "text", max: 30, required: true },
      { name: "group", label: "Group", type: "select", options: skillGroups, required: true },
      published,
    ],
  },
  certifications: {
    label: "Certifications",
    singular: "certification",
    description: "Courses, workshops and certificates.",
    titleField: "title",
    detailField: "issuer",
    fields: [
      { name: "title", label: "Title", type: "text", max: 100, required: true },
      { name: "issuer", label: "Issued by", type: "text", max: 100, required: true },
      { name: "issuedAt", label: "Issued", type: "month" },
      { name: "description", label: "What it covered", type: "textarea", max: 300 },
      { name: "credentialUrl", label: "Proof link", type: "url" },
      { name: "imageUrl", label: "Certificate image", type: "image" },
      published,
    ],
  },
  services: {
    label: "Services",
    singular: "service",
    description: "What people can hire you for. Shown on the home page.",
    titleField: "title",
    detailField: "description",
    fields: [
      { name: "title", label: "Title", type: "text", max: 60, required: true },
      { name: "description", label: "Description", type: "textarea", max: 260, required: true },
      published,
    ],
  },
  testimonials: {
    label: "Testimonials",
    singular: "testimonial",
    description: "The section stays hidden until you add the first one.",
    titleField: "author",
    detailField: "authorRole",
    fields: [
      { name: "quote", label: "What they said", type: "textarea", max: 420, required: true },
      { name: "author", label: "Name", type: "text", max: 80, required: true },
      { name: "authorRole", label: "Role and company", type: "text", max: 100 },
      published,
    ],
  },
} as const satisfies Record<string, Resource>;

export type ResourceKey = keyof typeof resources;
export const resourceKeys = Object.keys(resources) as ResourceKey[];
export const isResourceKey = (value: string): value is ResourceKey => Object.hasOwn(resources, value);
export const getResource = (key: ResourceKey): Resource => resources[key];

export const profileFields: readonly Field[] = [
  { name: "name", label: "Name", type: "text", max: 40, required: true },
  { name: "role", label: "Role", type: "text", max: 50, required: true },
  { name: "headline", label: "Headline", type: "text", max: 90, required: true, help: "The sentence under your name on the home page." },
  { name: "intro", label: "Introduction", type: "textarea", max: 320, required: true },
  { name: "about", label: "About you", type: "textarea", max: 2400, required: true, help: "The first sentence is the big headline on the About page, if it has at most 70 characters. Leave an empty line between paragraphs." },
  { name: "now", label: "What you are doing now", type: "textarea", max: 400 },
  { name: "photoUrl", label: "Photo", type: "image" },
  { name: "photoAlt", label: "Describe the photo", type: "text", max: 160 },
];

export const contactFields: readonly Field[] = [
  { name: "email", label: "Email", type: "email", required: true, help: "Shown on the site. Contact form messages go here too." },
  { name: "phone", label: "Phone", type: "text", max: 24, help: "Leave empty to hide it." },
  { name: "location", label: "Location", type: "text", max: 60, required: true },
  { name: "githubUrl", label: "GitHub", type: "url" },
  { name: "linkedinUrl", label: "LinkedIn", type: "url" },
  { name: "xUrl", label: "X", type: "url" },
  { name: "facebookUrl", label: "Facebook", type: "url" },
  { name: "instagramUrl", label: "Instagram", type: "url" },
];

export const seoFields: readonly Field[] = [
  { name: "title", label: "Search title", type: "text", max: 70, required: true },
  { name: "description", label: "Search description", type: "textarea", max: 170, required: true },
  { name: "imageUrl", label: "Share image", type: "image", help: "1200 by 630 pixels. Leave empty to use the generated one." },
  { name: "noIndex", label: "Hide from search engines", type: "switch" },
];
