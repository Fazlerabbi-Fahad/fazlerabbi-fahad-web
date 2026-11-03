/**
 * ALL SITE CONTENT LIVES HERE.
 * Edit text, links and projects in this file only; components read from it.
 * Keep this file free of imports so build scripts (vite.config.ts, scripts/*) can read it too.
 */

export type Fact = { label: string; value: string };

export type Role = {
  company: string;
  title: string;
  start: string;
  end: string;
  location?: string;
  bullets: string[];
};

export type ProjectImage = { src: string; alt: string; caption?: string };

export type Project = {
  slug: string;
  title: string;
  /** Who it was built for / where (optional). */
  client?: string;
  summary: string;
  role: string;
  stack: string[];
  year: string;
  status: string;
  images: {
    cover: ProjectImage;
    gallery: ProjectImage[];
  };
  links?: { live?: string; repo?: string };
  caseStudy: {
    problem: string[];
    approach: string[];
    role: string[];
    outcome: string[];
  };
};

export type SkillGroup = { name: string; items: string[] };
export type NowItem = { title: string; note: string; status: string };

// ─── Site / SEO ────────────────────────────────────────────────────────────────
export const site = {
  url: "https://fazlerabbi-fahad.web.app/",
  title: "Fazle Rabbi Fahad · Software Engineer in Dhaka",
  description:
    "Fazle Rabbi Fahad is a software engineer in Dhaka, Bangladesh, building calm, fast software with ASP.NET Core, C#, Angular, React and SQL Server.",
  ogImage: "/og.jpg",
  locale: "en_US",
};

// ─── Person ───────────────────────────────────────────────────────────────────
export const person = {
  name: "Fazle Rabbi Fahad",
  nameLines: ["Fazle Rabbi", "Fahad"],
  shortName: "Fahad",
  title: "Software Engineer",
  city: "Dhaka",
  country: "Bangladesh",
  timeZone: "Asia/Dhaka",
  intro: "I build calm, fast software for busy businesses.",
  summary:
    "Software engineer building scalable RESTful applications with ASP.NET Core, C#, Angular, React, and SQL Server. Experienced in Entity Framework Core, query optimization, and full-stack development of enterprise systems for POS, restaurant management, and retail. Focused on clean architecture, performance, and maintainable code.",
};

// ─── Links ────────────────────────────────────────────────────────────────────
export const links = {
  email: "fazlerabbifahad.54@gmail.com",
  github: "https://github.com/Fazlerabbi-Fahad",
  linkedin: "https://www.linkedin.com/in/fazle-rabbi-fahad/",
  resume: "/resume.pdf",
};

// ─── Section copy ─────────────────────────────────────────────────────────────
export const sections = {
  hero: { scrollCue: "Scroll, slowly" },
  about: {
    label: "About",
    facts: [
      { label: "Based in", value: "Dhaka, Bangladesh" },
      { label: "Focus", value: "Full-stack, enterprise systems" },
      { label: "Currently", value: "Software Engineer at PriyoShop" },
      { label: "Education", value: "B.Sc. CSE, AIUB" },
    ] satisfies Fact[],
  },
  experience: { label: "Experience", heading: "Where I've worked" },
  work: {
    label: "Selected work",
    heading: "Selected work",
    hint: "Use arrow keys to move between projects",
  },
  skills: { label: "Skills", heading: "Tools I reach for" },
  now: { label: "Now", heading: "What I'm working on" },
  contact: {
    label: "Contact",
    heading: "Let's build something calm.",
    lead: "Open to full-time roles and thoughtful freelance work. The quickest way to reach me is email.",
    cta: "Say hello",
    copied: "Email copied",
  },
  caseStudy: {
    problem: "Problem",
    approach: "Approach",
    role: "My role",
    outcome: "Outcome",
    next: "Next project",
    back: "All work",
  },
};

// ─── Experience ───────────────────────────────────────────────────────────────
export const experience: Role[] = [
  {
    company: "PriyoShop",
    title: "Software Engineer (Front-end and APIs)",
    start: "Jul 2024",
    end: "Present",
    location: "Dhaka",
    bullets: [
      "RESTful APIs in ASP.NET Core (C#) for POS, restaurant, and retail management systems.",
      "Entity Framework Core and SQL query optimization.",
      "Angular dashboards with NgRx for order processing and inventory management.",
      "Distribution management, hub dashboards, and asset management modules.",
    ],
  },
  {
    company: "Kompass Technologies Ltd.",
    title: "Front-End Intern",
    start: "Sep 2023",
    end: "Jan 2024",
    location: "Dhaka",
    bullets: [
      "Built the appointment and event management website my.hellokompass.com.",
      "Responsive UI with React and Material UI.",
      "Webcam integration.",
      "Accessibility improvements.",
    ],
  },
];

export const education = {
  degree: "B.Sc. in Computer Science & Engineering",
  school: "American International University-Bangladesh (AIUB)",
  start: "2020",
  end: "2024",
};

// ─── Projects ─────────────────────────────────────────────────────────────────
// Images live in /public/images/projects/<slug>/. Regenerate placeholders with `npm run assets`,
// or drop in your own files with the same names.
export const projects: Project[] = [
  {
    slug: "simplepos",
    title: "SimplePOS",
    client: "PriyoShop",
    summary:
      "A full-featured POS dashboard and website for sales, orders, and inventory.",
    role: "Front-end and Back-end engineer",
    stack: ["Angular", "NgRx", "Bootstrap" , "ASP.NET Core", "SQL Server"],
    year: "2024",
    status: "Live",
    images: {
      cover: {
        src: "/images/projects/simplepos/cover.webp",
        alt: "Abstract illustration of a receipt and product tiles in soft sage and sand tones",
      },
      gallery: [
        {
          src: "/images/projects/simplepos/detail-1.webp",
          alt: "Abstract wireframe of a sales dashboard with a sidebar, summary tiles and a calm line chart",
          caption: "Dashboard structure, sketched without real data.",
        },
        {
          src: "/images/projects/simplepos/detail-2.webp",
          alt: "Close-up abstract illustration of stacked receipt lines",
          caption: "Orders and receipts follow one consistent rhythm.",
        },
      ],
    },
    caseStudy: {
      problem: [
        "Shops and restaurants were juggling sales, orders, and stock across separate tools. Owners wanted one place to ring up a sale, follow an order, and trust the inventory count at the end of the day.",
      ],
      approach: [
        "An Angular dashboard with NgRx keeps order and stock state predictable, so screens stay in sync as sales come in. Behind it, RESTful ASP.NET Core APIs with Entity Framework Core talk to SQL Server.",
        "The heaviest reporting queries were profiled and reshaped so lists and summaries stay quick as data grows. Screens favour large, clear actions for people working at a busy counter.",
      ],
      role: [
        "I build front-end modules in Angular and NgRx and the APIs they rely on, from data models and endpoints to query tuning and UI states.",
      ],
      outcome: [
        "Sales, orders live in one calm place, and the codebase is set up so new modules slot in without rewiring the old ones.",
      ],
    },
  },
    {
    slug: "priyoshop",
    title: "PriyoShop",
    client: "PriyoShop",
    summary:
      "B2B retail distribution platform for Bangladeshi MSMEs, where I build POS, order, inventory, and distribution modules.",
    role: "Software Engineer (front end and APIs)",
    stack: ["Angular", "NgRx", "Bootstrap", "ASP.NET Core", "Entity Framework Core", "SQL Server"],
    year: "2024 – Present",
    status: "Ongoing",
    images: {
      cover: {
        src: "/images/projects/linkpocket/cover.webp",
        alt: "Abstract illustration of a receipt and product tiles in soft sage and sand tones",
      },
      gallery: [
        {
          src: "/images/projects/linkpocket/detail-1.webp",
          alt: "Abstract wireframe of a sales dashboard with a sidebar, summary tiles and a calm line chart",
          caption: "Dashboard structure, sketched without real data.",
        },
        {
          src: "/images/projects/linkpocket/detail-2.webp",
          alt: "Close-up abstract illustration of stacked receipt lines",
          caption: "Orders and receipts follow one consistent rhythm.",
        },
      ],
    },
    caseStudy: {
      problem: [
        "Shops were juggling sales, orders, and stock across separate tools. Owners wanted one place to ring up a sale, follow an order, and trust the inventory count at the end of the day.",
      ],
      approach: [
        "Angular dashboards with NgRx keep order and stock state predictable, so screens stay in sync as sales come in. Behind them, RESTful ASP.NET Core APIs with Entity Framework Core talk to SQL Server.",
        "The heaviest reporting queries were profiled and reshaped so lists and summaries stay quick as data grows. Screens favour large, clear actions for people working at a busy counter.",
      ],
      role: [
        "I build front-end modules in Angular and NgRx and the APIs they rely on, from data models and endpoints to query tuning and UI states, distribution management, hub dashboards, and asset management.",
      ],
      outcome: [
        "Sales, orders, and stock now live in one calm place, and the codebase is set up so new modules slot in without rewiring the old ones.",
      ],
    },
  },
  // CONFIRM: edit or remove before publishing
  {
    slug: "hub-control-room",
    title: "Hub Control Room",
    client: "PriyoShop",
    summary: "A real-time dashboard for distribution hub performance.",
    role: "Front-end and Back-end engineer",
    stack: ["Next.js","Tailwind CSS" ,"ASP.NET Core"],
    year: "2025",
    status: "Internal tool",
    images: {
      cover: {
        src: "/images/projects/hub-control-room/cover.webp",
        alt: "Abstract illustration of a hub with soft radiating routes",
      },
      gallery: [
        {
          src: "/images/projects/hub-control-room/detail-1.webp",
          alt: "Abstract wireframe of a monitoring dashboard with tiles and a trend line, no real data",
          caption: "Layout sketch only. No internal data is shown.",
        },
        {
          src: "/images/projects/hub-control-room/detail-2.webp",
          alt: "Abstract illustration of concentric rings and route dots",
          caption: "Hubs, routes, and the flow between them.",
        },
      ],
    },
    links: { live: "https://prelive.priyoshopretail.com/#/login" },
    caseStudy: {
      problem: [
        "Distribution teams needed a shared, always-current view of how each hub was doing, instead of piecing it together from reports after the fact.",
      ],
      approach: [
        "A control-room style dashboard that refreshes on its own and highlights what needs attention first. Data is shaped by ASP.NET Core APIs, and the Angular front end uses NgRx to keep each panel consistent while it updates.",
        "Visual noise was kept low on purpose: a few clear indicators, calm colours, and detail only when someone asks for it.",
      ],
      role: [
        "I built dashboard modules and the endpoints behind them, and worked on keeping the queries fast enough for frequent refreshes.",
      ],
      outcome: [
        "Hub performance became something the team can glance at during the day, not something they wait for at the end of it.",
      ],
    },
  },
  // CONFIRM: edit or remove before publishing
  {
    slug: "hrms",
    title: "HRMS",
    summary:
      "An HR management system built on ASP.NET Core Clean Architecture.",
    role: "Sole developer",
    stack: ["Angular", "ASP.NET Core", "C#", "Entity Framework Core", "SQL Server"],
    year: "2024",
    status: "Portfolio project",
    images: {
      cover: {
        src: "/images/projects/hrms/cover.webp",
        alt: "Abstract illustration of a calm grid of circles representing people",
      },
      gallery: [
        {
          src: "/images/projects/hrms/detail-1.webp",
          alt: "Abstract wireframe of an HR dashboard with a list and summary tiles",
          caption: "Employees, departments, and requests in one place.",
        },
        {
          src: "/images/projects/hrms/detail-2.webp",
          alt: "Abstract illustration of layered rings for clean architecture layers",
          caption: "Domain at the centre, infrastructure at the edge.",
        },
      ],
    },
    links: { repo: "https://github.com/Fazlerabbi-Fahad/hrms-api" },
    caseStudy: {
      problem: [
        "I wanted a realistic project to practise structuring a larger ASP.NET Core system so it stays easy to change as features pile up.",
      ],
      approach: [
        "The solution follows Clean Architecture: Domain, Application, Infrastructure, and API layers, with dependencies pointing inward. Entity Framework Core handles persistence against SQL Server.",
        "Features such as employees, departments, attendance, and leave live in their own slices, so each can grow without tangling the others.",
      ],
      role: [
        "Everything: modelling, API design, data access, validation, and documentation.",
      ],
      outcome: [
        "A reference codebase I reach for when starting new .NET services, and a clear way to explain how I like to structure backend work.",
      ],
    },
  },
  // CONFIRM: edit or remove before publishing
  // {
  //   slug: "linkpocket",
  //   title: "LinkPocket",
  //   summary: "Save, pin, search, and share links, with QR codes for each one.",
  //   role: "Full-stack developer",
  //   stack: ["Next.js", "Express", "MongoDB", "JWT"],
  //   year: "2026",
  //   status: "In progress",
  //   images: {
  //     cover: {
  //       src: "/images/projects/linkpocket/cover.webp",
  //       alt: "Abstract illustration of linked rounded shapes and a QR-like pattern",
  //     },
  //     gallery: [
  //       {
  //         src: "/images/projects/linkpocket/detail-1.webp",
  //         alt: "Abstract wireframe of a link library with search and pinned items",
  //         caption: "Pinned links up top, everything else one search away.",
  //       },
  //       {
  //         src: "/images/projects/linkpocket/detail-2.webp",
  //         alt: "Abstract QR-like pattern in sage and sand",
  //         caption: "Every saved link can become a QR code.",
  //       },
  //     ],
  //   },
  //   caseStudy: {
  //     problem: [
  //       "Useful links end up scattered across chats, notes, and browser tabs. Sharing one in person usually means spelling out a long URL.",
  //     ],
  //     approach: [
  //       "A Next.js front end over an Express and MongoDB API. Users sign in with JWT-based auth, save links, pin favourites, search across everything, and generate a QR code for any link.",
  //       "An admin area covers moderation and basic housekeeping.",
  //     ],
  //     role: [
  //       "Design and full-stack development, from the data model to the interface.",
  //     ],
  //     outcome: [
  //       "In progress. The core save, pin, search, and share flow is the current focus.",
  //     ],
  //   },
  // },
  // CONFIRM: edit or remove before publishing
  {
    slug: "startup-graveyard-bangladesh",
    title: "Startup Graveyard Bangladesh",
    summary:
      "Case studies of Bangladeshi startups that did not make it, and why.",
    role: "Full-stack developer",
    stack: ["Next.js", "React admin", "Tailwind CSS", "Node.js", "Express", "MongoDB"],
    year: "2026",
    status: "In progress",
    images: {
      cover: {
        src: "/images/projects/bangladesh-startup-graveyard/cover.png",
        alt: "Abstract illustration of quiet stone shapes along a horizon at dusk",
      },
      gallery: [
        {
          src: "/images/projects/bangladesh-startup-graveyard/detail-1.png",
          alt: "Abstract wireframe of an article page with a reading column",
          caption: "Long-form case studies with a calm reading column.",
        },
        {
          src: "/images/projects/bangladesh-startup-graveyard/detail-2.png",
          alt: "Abstract illustration of a horizon with soft stones",
          caption: "Every story gets its own quiet page.",
        },
      ],
    },
    links: { repo: "https://startup-graveyard-bd.vercel.app" },
    caseStudy: {
      problem: [
        "Lessons from failed startups in Bangladesh rarely get written down, so founders keep repeating the same mistakes.",
      ],
      approach: [
        "A Next.js reading site for respectful, well-sourced case studies, with a React admin for writing and editing them, backed by Node.js and MongoDB.",
      ],
      role: ["Concept, design, and full-stack development."],
      outcome: [
        "In progress. The first case studies are being researched and written.",
      ],
    },
  },
];

// ─── Skills ───────────────────────────────────────────────────────────────────
export const skills: SkillGroup[] = [
  { name: "Languages", items: ["C#", "TypeScript", "JavaScript", "SQL"] },
  {
    name: "Frontend",
    items: [
      "Angular",
      "NgRx",
      "React",
      "Redux",
      "Next.js",
      "Bootstrap",
      "Tailwind",
      "Material UI",
      "HTML",
      "CSS",
    ],
  },
  {
    name: "Backend",
    items: ["ASP.NET Core", "Entity Framework Core", "Express", "REST APIs"],
  },
  { name: "Data", items: ["SQL Server", "MongoDB"] },
  { name: "Tools", items: ["Git", "Postman", "Swagger"] },
];

// ─── Now ──────────────────────────────────────────────────────────────────────
export const now: NowItem[] = [
  {
    title: "LinkPocket",
    note: "A small, quiet home for the links I keep losing, with QR codes for sharing in person.",
    status: "Building",
  },
  {
    title: "Bangladesh Startup Graveyard",
    note: "Writing honest case studies of local startups that closed, so the lessons are not lost.",
    status: "Researching",
  }
];
