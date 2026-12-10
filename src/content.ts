/**
 * All site content lives in this file. Components only read from it.
 *
 * Anything starting with "TODO:" is a slot for you to fill in. TODO values are
 * never rendered on the live site (the line or link is simply left out), and in
 * `npm run dev` they are listed in the browser console so you can find them.
 *
 * Keep this file free of imports: vite.config.ts reads it at build time too.
 */

export type Status = 'Live' | 'Ongoing' | 'Internal' | 'In progress' | 'Personal';

export interface Role {
  company: string;
  role: string;
  start: string;
  end: string;
  /** Each bullet starts with a verb. `outcome` is appended when it isn't a TODO. */
  bullets: { text: string; outcome?: string }[];
  tags: string[];
}

export interface Project {
  title: string;
  year: string;
  status: Status;
  problem: string;
  built: [string, string];
  tags: string[];
  live?: string;
  code?: string;
  /** Optional 16:10 screenshot in /public, e.g. "/images/projects/simplepos.webp" (1600×1000). */
  image?: { src: string; alt: string };
}

export const site = {
  url: 'https://fazlerabbi-fahad.web.app/',
  title: 'Fazle Rabbi Fahad · Software Engineer',
  description:
    'Fazle Rabbi Fahad is a full-stack software engineer in Dhaka building ASP.NET Core APIs and Angular/React dashboards for retail and distribution businesses.',
  ogImage: '/og.jpg',
};

export const person = {
  name: 'Fazle Rabbi Fahad',
  jobTitle: 'Software Engineer',
  location: 'Dhaka, Bangladesh',
  employer: 'PriyoShop',
  school: 'American International University-Bangladesh (AIUB)',
  headline:
    'Software engineer building ASP.NET Core APIs and Angular/React apps for different businesses.',
  subline:
    'Currently at PriyoShop, working on POS, inventory and distribution systems used by MSMEs across Bangladesh.',
  availability: 'Open to full-time software engineering roles.',
};

export const links = {
  email: 'fazlerabbifahad.54@gmail.com',
  github: 'https://github.com/Fazlerabbi-Fahad',
  linkedin: 'https://www.linkedin.com/in/fazle-rabbi-fahad/',
  resume: '/Software Engineer-Fazle Rabbi Fahad.pdf',
};

export const about = {
  paragraphs: [
    'I’m a software engineer at PriyoShop, where I build RESTful APIs in ASP.NET Core and C# and the Angular dashboards that sit on top of them. The work covers point-of-sale, restaurant and retail management: orders, inventory, distribution and asset tracking.',
    'Most of my time goes into the parts users don’t see: Entity Framework Core models, SQL Server queries that stay fast as data grows, and a clean separation between layers so the next feature is easier to add than the last one. I also build with React and Next.js when a project calls for it.',
  ],
  facts: [
    { term: 'Based in', detail: 'Dhaka, Bangladesh' },
    { term: 'Focus', detail: 'ASP.NET Core APIs, Angular and React front ends, SQL Server' },
    { term: 'Currently', detail: 'Software Engineer at PriyoShop' },
    {
      term: 'Education',
      detail: 'B.Sc. in Computer Science & Engineering, AIUB, 2020–2024',
    },
  ],
};

export const experience: Role[] = [
  {
    company: 'PriyoShop',
    role: 'Front-end Developer (Front-end & APIs)',
    start: 'Jul 2024',
    end: 'Present',
    bullets: [
      {
        text: 'Develop Angular dashboards with NgRx for order processing and inventory management',
      },
      {
        text: 'Deliver distribution management, hub dashboard and asset management modules',
        outcome: 'TODO: e.g. "adopted by N distribution hubs"',
      },
      {
        text: 'Build RESTful APIs in ASP.NET Core (C#) for POS, restaurant and retail management systems',
        outcome: 'TODO: e.g. "used by N retailers" or "handling N orders a day"',
      },
      {
        text: 'Optimize Entity Framework Core models and SQL Server queries',
        outcome: 'TODO: e.g. "reducing report query time by N%"',
      },
    ],
    tags: ['ASP.NET Core', 'C#', 'EF Core', 'SQL Server', 'Angular', 'NgRx'],
  },
  {
    company: 'Kompass Technologies Ltd.',
    role: 'Front-End Intern',
    start: 'Sep 2023',
    end: 'Jan 2024',
    bullets: [
      { text: 'Built my.hellokompass.com, an appointment and event management site' },
      { text: 'Developed a responsive UI with React and Material UI' },
      { text: 'Implemented webcam integration in the React front end' },
      {
        text: 'Improved accessibility across the site',
        outcome: 'TODO: e.g. "raising the Lighthouse accessibility score from N to N"',
      },
    ],
    tags: ['React', 'Material UI'],
  },
];

export const projects: Project[] = [
  {
    title: 'SimplePOS',
    year: '2024',
    status: 'Live',
    problem: 'One dashboard and website for a shop’s sales, orders and inventory.',
    built: [
      'Built the Angular dashboard with NgRx state for sales, orders and stock',
      'Built the ASP.NET Core APIs and SQL Server data layer behind it',
    ],
    tags: ['Angular', 'NgRx', 'Bootstrap', 'ASP.NET Core', 'SQL Server'],
    live: 'TODO: live URL',
  },
  {
    title: 'PriyoShop',
    year: '2024–present',
    status: 'Ongoing',
    problem: 'A B2B retail distribution platform for Bangladeshi MSMEs.',
    built: [
      'Build the POS, order and inventory modules in Angular with NgRx',
      'Build distribution modules and the ASP.NET Core and EF Core APIs they use',
    ],
    tags: ['Angular', 'NgRx', 'Bootstrap', 'ASP.NET Core', 'EF Core', 'SQL Server'],
    live: 'TODO: public PriyoShop URL',
  },
  {
    title: 'Hub Control Room',
    year: '2025',
    status: 'Internal',
    problem: 'A real-time view of how each distribution hub is performing.',
    built: [
      'Built the real-time dashboard UI with Next.js and Tailwind CSS',
      'Built the ASP.NET Core endpoints that feed its panels',
    ],
    tags: ['Next.js', 'Tailwind CSS', 'ASP.NET Core'],
  },
  {
    title: 'HRMS',
    year: '2024',
    status: 'Personal',
    problem: 'An HR management system built to practise Clean Architecture in .NET.',
    built: [
      'Structured the API in Domain, Application, Infrastructure and API layers',
      'Built an Angular client on top of ASP.NET Core, EF Core and SQL Server',
    ],
    tags: ['Angular', 'ASP.NET Core', 'C#', 'EF Core', 'SQL Server'],
    code: 'https://github.com/Fazlerabbi-Fahad/hrms-api',
  },
  {
    title: 'Startup Graveyard Bangladesh',
    year: '2026',
    status: 'In progress',
    problem: 'Case studies of Bangladeshi startups that did not make it, and why.',
    built: [
      'Building the Next.js reading site and a React Admin editor for case studies',
      'Building the Node.js and Express API on MongoDB',
    ],
    tags: ['Next.js', 'React Admin', 'Tailwind CSS', 'Node.js', 'Express', 'MongoDB'],
    live: 'https://startup-graveyard-bd.vercel.app',
    image: {
      src: '/images/projects/startup-graveyard.webp',
      alt: 'Startup Graveyard home page: the heading “Startup Graveyard”, a short introduction and a search field for the archive',
    },
  },
];

/** Show a neutral 16:10 placeholder on cards without a screenshot. Set to false to hide them. */
export const showImagePlaceholders = true;

export const skills: { group: string; items: string[] }[] = [
  { group: 'Languages', items: ['C#', 'TypeScript', 'JavaScript', 'SQL'] },
  {
    group: 'Frontend',
    items: [
      'Angular',
      'NgRx',
      'React',
      'Redux',
      'Next.js',
      'Bootstrap',
      'Tailwind CSS',
      'Material UI',
      'HTML',
      'CSS',
    ],
  },
  { group: 'Backend', items: ['ASP.NET Core', 'Entity Framework Core', 'Express', 'REST APIs'] },
  { group: 'Data', items: ['SQL Server', 'MongoDB'] },
  { group: 'Tools', items: ['Git', 'Postman', 'Swagger'] },
];

export const now: { title: string; note: string; status: string }[] = [
  {
    title: 'LinkPocket',
    note: 'A small home for saved links, with QR codes for sharing them in person.',
    status: 'Building',
  },
  {
    title: 'Startup Graveyard Bangladesh',
    note: 'Honest case studies of local startups that closed.',
    status: 'Researching',
  },
];

export const isTodo = (value: string | undefined): boolean =>
  !value || value.trim().startsWith('TODO');
