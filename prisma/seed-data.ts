import type { Prisma } from "../lib/generated/prisma/client";
import media from "./seed-media.json";

const month = (value: string) => new Date(`${value}-01T00:00:00.000Z`);

export const mediaItems = Object.values(media);

export const profile: Prisma.ProfileCreateInput = {
  name: "Saugat Adhikari",
  role: "Software Engineer",
  headline: "I build web products people use for real work.",
  intro:
    "Three years of React, Next.js and TypeScript in production, with NestJS and PostgreSQL behind them. I lead the web platform at Online Notes Nepal, where students read, practise and sit mock tests.",
  about: [
    "I started by teaching. In 2022 I was explaining pointers and loops to rooms of students in Bhadrapur, and later in Birtamode. Teaching C++ to beginners is a quick way to find out what you only think you understand.",
    "Then I moved to building. At Dome Infosys I shipped recruitment, healthcare and restaurant software for clients. Today I lead the web platform at Online Notes Nepal: the public site, the student dashboard and the CMS behind both.",
    "The part I enjoy most is the tool behind the site. I have built several page builders and content systems that let people who do not write code change their own pages without breaking them.",
  ].join("\n\n"),
  now: "Leading the web platform at Online Notes Nepal and mentoring its frontend developers.",
  location: "Kathmandu, Nepal",
  email: "asaugat04@gmail.com",
  phone: "+977 981-4057843",
  isAvailable: true,
  availability: "Open to a conversation about the right role or project",
  photoUrl: media["saugat-adhikari"].url,
  photoAlt: "Saugat Adhikari outdoors, arms folded, with green hills behind",
  resumePublicId: "portfolio/document/saugat-adhikari-resume",
  resumeUpdatedAt: new Date("2026-12-28T00:00:00.000Z"),
  githubUrl: "https://github.com/asaugat04",
  linkedinUrl: "https://www.linkedin.com/in/asaugat04/",
  facebookUrl: "https://www.facebook.com/asaugat04",
  instagramUrl: "https://www.instagram.com/asaugat04",
};

export const experience: Prisma.ExperienceCreateManyInput[] = [
  {
    role: "Software Engineer",
    company: "Online Notes Nepal",
    location: "Baneshwor, Kathmandu",
    startDate: month("2025-06"),
    summary: "Leading the web platform: the public site, the student dashboard and the CMS that runs both.",
    highlights: [
      "Built a CMS with drag-and-drop page composition and reusable content blocks",
      "Set up a Turborepo monorepo with shared components and utilities",
      "Built study materials, mock tests, rich content editing and the admin workflows behind them",
      "Improved search visibility and Core Web Vitals with server rendering, generated metadata and automated sitemaps",
      "Mentor frontend developers through code review and technical discussion",
    ],
    technologies: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Turborepo", "TanStack Query", "Redux Toolkit", "NestJS", "PostgreSQL", "Docker"],
  },
  {
    role: "Frontend Engineer",
    company: "Dome Infosys",
    location: "Gaushala, Kathmandu",
    startDate: month("2024-02"),
    endDate: month("2025-05"),
    summary: "Client products across recruitment, healthcare, content and restaurant software.",
    highlights: [
      "Built admin dashboards, sign-in flows and CMS modules for several client projects",
      "Connected REST APIs and managed state for multi-step business workflows",
      "Made pages faster with code splitting, lazy loading and component refactoring",
    ],
    technologies: ["React", "Next.js", "TypeScript", "Redux Toolkit", "Formik", "Yup", "Tailwind CSS", "Framer Motion"],
  },
  {
    role: "Frontend Developer and Instructor",
    company: "Smart Computer",
    location: "Birtamode",
    startDate: month("2022-12"),
    endDate: month("2023-05"),
    summary: "Rebuilt the institute's website and taught programming to groups of 10 to 20 students.",
    highlights: [
      "Rebuilt the website with React and Tailwind CSS",
      "Planned and taught hands-on classes in C, C++ and JavaScript",
      "Gave students one-on-one help and coding exercises",
    ],
    technologies: ["React", "Tailwind CSS", "JavaScript", "C++"],
  },
  {
    role: "Programming Instructor",
    company: "Center for Information Technology (CIT)",
    location: "Bhadrapur",
    startDate: month("2022-01"),
    endDate: month("2022-08"),
    summary: "Taught C, C++ and JavaScript with a focus on problem solving and object-oriented programming.",
    highlights: ["Designed exercises, assignments and projects, and assessed students through practical work"],
    technologies: ["C", "C++", "JavaScript"],
  },
];

export const education: Prisma.EducationCreateManyInput[] = [
  {
    degree: "BSc in Computer Science and Information Technology",
    institution: "Mechi Multiple Campus",
    location: "Bhadrapur, Jhapa",
    endDate: month("2024-07"),
  },
  {
    degree: "Higher Secondary Education, Science",
    institution: "Laxmi Secondary School",
    location: "Birtamode, Jhapa",
    endDate: month("2019-11"),
  },
];

const skill = (group: string, names: string[]) => names.map((name) => ({ name, group }));

const deviceKeys: Record<string, string> = {
  React: "React",
  "Next.js": "Next",
  TypeScript: "TS",
  NestJS: "Nest",
  PostgreSQL: "PG",
  "Tailwind CSS": "TW",
  "Redux Toolkit": "RTK",
  TypeORM: "ORM",
  MySQL: "SQL",
};

export const skills: Prisma.SkillCreateManyInput[] = [
  ...skill("Frontend", ["React", "Next.js"]),
  ...skill("Languages", ["TypeScript"]),
  ...skill("Backend", ["NestJS"]),
  ...skill("Database", ["PostgreSQL"]),
  ...skill("Frontend", ["Tailwind CSS", "Redux Toolkit"]),
  ...skill("Backend", ["TypeORM"]),
  ...skill("Database", ["MySQL"]),
  ...skill("Languages", ["JavaScript", "Python", "C", "C++"]),
  ...skill("Frontend", ["React Native", "TanStack Query", "React Hook Form", "Zod", "HTML", "CSS"]),
  ...skill("Backend", ["Node.js", "Express"]),
  ...skill("Tools", ["Docker", "Git", "Turborepo", "Figma"]),
  ...skill("Ways of working", ["Agile", "Scrum", "Kanban"]),
].map((item) => ({ ...item, onDevice: item.name in deviceKeys, keyLabel: deviceKeys[item.name] ?? null }));

export const certifications: Prisma.CertificationCreateManyInput[] = [
  {
    title: "React.js and GitHub",
    issuer: "Mechi Multiple Campus",
    issuedAt: month("2023-06"),
    description: "A 30-hour workshop on building with React and working with GitHub.",
    imageUrl: media["react-github-workshop"].url,
  },
  {
    title: "Cyber Security and Ethical Hacking",
    issuer: "Mechi Multiple Campus",
    issuedAt: month("2022-09"),
    description: "A 33-hour workshop run by the Department of Computer Science and Information Technology.",
    imageUrl: media["cyber-security-workshop"].url,
  },
];

export const services: Prisma.ServiceCreateManyInput[] = [
  {
    title: "Product frontends",
    description: "Dashboards, portals and public sites in React and Next.js, from the first screen to production.",
  },
  {
    title: "Content systems",
    description: "A CMS your team can use without calling a developer, with page building that keeps the design intact.",
  },
  {
    title: "Speed and search",
    description: "Server rendering, Core Web Vitals, metadata and sitemaps for sites that need to be found and load fast.",
  },
];

export const projects: Prisma.ProjectCreateManyInput[] = [
  {
    slug: "online-notes-nepal",
    title: "Online Notes Nepal",
    kind: "Learning platform",
    summary: "Study notes, mock tests and exam preparation for students, with a CMS that runs the whole site.",
    role: "Led frontend development for the public site and the CMS, and contributed to the NestJS backend.",
    highlights: [
      "Built the complete frontend for the public website and the admin CMS",
      "Automated sitemap generation for a large, changing set of pages",
      "Solved the rendering of mathematical content inside notes and tests",
      "Raised search visibility and Core Web Vitals with server rendering and generated metadata",
    ],
    technologies: ["Next.js", "React", "TypeScript", "NestJS", "MySQL", "TypeORM", "Tailwind CSS", "Redux Toolkit"],
    liveUrl: "https://onlinenotesnepal.com/",
    isFeatured: true,
  },
  {
    slug: "acms-360",
    title: "ACMS 360",
    kind: "College management system",
    summary: "One system for many colleges, with separate portals for admins, teachers, students and parents.",
    highlights: [
      "Role-based portals, with each college seeing only its own data",
      "Student onboarding that assigns IDs, roll numbers and semester enrolment in one transaction",
      "Results from Excel uploads, with configurable grading, controlled publishing and rankings that handle ties",
      "Assignment review with deadlines, teacher feedback and a kept history of resubmissions",
    ],
    technologies: ["Next.js", "React", "NestJS", "PostgreSQL", "Redis"],
    liveUrl: "https://acms360.com/",
    coverUrl: media["acms-360"].url,
    coverAlt: "ACMS 360 home page introducing the school and college management platform",
    isFeatured: true,
  },
  {
    slug: "jobscater",
    title: "Jobscater",
    kind: "Recruitment platform",
    summary: "Connects employers and job seekers, from the first search to a finished CV.",
    role: "Developed the frontend for Leelak HR Services.",
    highlights: [
      "Built dashboards, sign-in flows and job listings for several kinds of user",
      "Built the CV generator and the AI-assisted recruitment features",
      "Connected REST APIs with reusable state management",
    ],
    technologies: ["React", "Next.js", "TypeScript", "RTK Query", "Redux Toolkit"],
    liveUrl: "https://jobscater.com/",
    coverUrl: media.jobscater.url,
    coverAlt: "Jobscater home page with a job search form",
    isFeatured: true,
  },
  {
    slug: "kheldrishya",
    title: "Kheldrishya CMS",
    kind: "Sports news CMS",
    summary: "A news portal whose editors build and rearrange their own pages by dragging sections.",
    role: "Built the complete frontend and contributed to the NestJS backend.",
    highlights: [
      "Drag-and-drop page sections, so editors change layouts without a developer",
      "Posts, categories, tags, pages, a media library and a rich text editor",
      "Role-based access, activity logs and newsletter management",
      "Redis caching and error monitoring on the backend",
    ],
    technologies: ["React", "Next.js", "NestJS", "PostgreSQL", "TypeORM", "Redis"],
    liveUrl: "https://kheldrishya.com/",
    coverUrl: media.kheldrishya.url,
    coverAlt: "Kheldrishya sports news home page in Nepali",
    isFeatured: true,
  },
  {
    slug: "hamrorestro",
    title: "HamroRestro",
    kind: "Restaurant management system",
    summary: "Orders, accounts and suppliers for many restaurants, each on its own subdomain.",
    role: "Developed key frontend modules.",
    highlights: [
      "Built the order management, accounts and supplier modules",
      "Connected orders, accounting and inventory with the backend team",
      "Worked within a multi-tenant architecture that keeps each restaurant apart",
    ],
    technologies: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
  },
  {
    slug: "vatsalya",
    title: "Vatsalya",
    kind: "Healthcare website",
    summary: "The website of a fertility clinic: treatments, doctors and enquiries, all managed by its own team.",
    role: "Led frontend development.",
    highlights: [
      "Built service pages, doctor profiles and enquiry forms",
      "Connected every page to a CMS the clinic runs itself",
      "Improved search visibility, accessibility and page speed",
    ],
    technologies: ["Next.js", "React", "TypeScript"],
    liveUrl: "https://vatsalya.com.np/",
    coverUrl: media.vatsalya.url,
    coverAlt: "Vatsalya clinic home page with a mother holding a baby",
  },
  {
    slug: "pos-plaza-nepal",
    title: "POS Plaza Nepal",
    kind: "Online store",
    summary: "An online store with inventory, returns, local payments and a full back office.",
    highlights: [
      "Guest and signed-in checkout with eSewa payments, manual orders and returns",
      "Inventory with variants, specifications and stock tracking",
      "Sales reports, and checks that find gaps in the product catalogue",
      "Uploads that resume after a dropped connection",
    ],
    technologies: ["Next.js", "NestJS", "PostgreSQL", "TypeORM"],
  },
];
