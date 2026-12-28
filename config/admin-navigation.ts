import { resourceKeys, resources } from "@/lib/admin/resources";
import { routes } from "./routes";

const screen = (path: string) => `${routes.admin}/${path}`;

export const adminScreens = {
  profile: screen("profile"),
  contact: screen("contact-details"),
  resume: screen("resume"),
  seo: screen("seo"),
  media: screen("media"),
  messages: screen("messages"),
  account: screen("account"),
  list: (key: string) => screen(key),
  record: (key: string, id: string) => screen(`${key}/${id}`),
  /** Outside the dashboard frame, so a draft is seen at its real width. */
  postPreview: (id: string) => `/preview/${id}`,
};

export const adminNavigation = [
  {
    label: "Overview",
    items: [
      { label: "Home", href: routes.admin },
      { label: "Messages", href: adminScreens.messages },
    ],
  },
  {
    label: "Content",
    items: [
      { label: "Profile", href: adminScreens.profile },
      ...resourceKeys.map((key) => ({ label: resources[key].label, href: adminScreens.list(key) })),
      { label: "Resume file", href: adminScreens.resume },
      { label: "Contact details", href: adminScreens.contact },
    ],
  },
  {
    label: "Site",
    items: [
      { label: "Search and sharing", href: adminScreens.seo },
      { label: "Media library", href: adminScreens.media },
      { label: "Account", href: adminScreens.account },
    ],
  },
];
