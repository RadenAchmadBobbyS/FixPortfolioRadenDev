export type PageRoute = "home" | "about" | "work" | "tech-stack" | "contact";

export type ProjectKey =
  | "astra-3d"
  | "lppom"
  | "ragdalion-cli"
  | "businessos"
  | "smartfactor-ai"
  | "rdl-fleet"
  | "maintenance-sys"
  | "tpq-digital"
  | "gls-creative"
  | "spiraalbersih"
  | "belibesar"
  | "hermes-store"
  | "urbanize"
  | "mybooks"
  | "quiz-game"
  | "sedot-wc"
  | "wrkp-food"
  | "bobby-dev-v1";

export const PROFILE = {
  brand: "Rabs®",
  brandUpper: "RABS®",
  fullName: "Raden Achmad Bobby Syakir",
  shortName: "Bobby Syakir",
  role: "Software Engineer",
  subtitle: "Fullstack & Frontend Engineer",
  location: "Jakarta, Indonesia",
  phone: "+62 896 71796 434",
  email: "bobbysyakir18@gmail.com",
  cvUrl: "/Raden-Achmad-Bobby-Syakir-CV.pdf",
  cvFilename: "Raden-Achmad-Bobby-Syakir-CV.pdf",
  linkedin: "https://www.linkedin.com/in/bobby-syakir-80a957150/",
  github: "https://github.com/RadenAchmadBobbyS",
  whatsappUrl: "https://wa.me/6289671796434",
} as const;

export interface ProjectItem {
  id: ProjectKey;
  code: string;
  idxLabel: string;
  title: string;
  shortTitle: string;
  tag: string;
  category: string;
  year: string;
  client: string;
  role: string;
  shortDesc: string;
  summary: string;
  outcome: string;
  deliverables: string[];
  primaryImage: string;
  images: string[];
}

export const ASSETS = {
  bobbyCutout: "/assets/aistudio/unnamed.png",
  bobbyCutoutFallback: "/assets/aistudio/unnamed.png",
  bobbyAvatar: "/assets/aistudio/unnamed.png",

  // Legacy / CV Projects
  astra3d: "/assets/projects/legacy/astra-3d.png",
  ragdalionCli: "/assets/projects/legacy/ragdalion-cli.png",
  lppom: "/assets/projects/legacy/lppom.png",
  lppomLogo: "/assets/projects/legacy/lppom-logo.png",
  smartfactorAi: "/assets/projects/legacy/smartfactor-ai.png",
  rdlFleet: "/assets/projects/legacy/rdl-fleet.png",
  maintenance: "/assets/projects/legacy/maintenance.png",
  belibesar: "/assets/projects/legacy/belibesar.png",
  hermesStore: "/assets/projects/legacy/hermes-store.png",
  mybooksLibrary: "/assets/projects/legacy/mybooks-library.png",
  urbanize: "/assets/projects/legacy/urbanize.webp",
  quizGame: "/assets/projects/legacy/quiz-game.png",
  sedotWc: "/assets/projects/legacy/sedot-wc-mandala.png",
  wrkpFood: "/assets/projects/legacy/wrkp-food.png",
  bobbyDevV1: "/assets/projects/legacy/bobby-dev-v1.png",

  // BANR - BusinessOS
  osHero: "/assets/projects/banr/os/OS-HERO.png",
  osOverview: "/assets/projects/banr/os/OS-OVERVIEW.png",
  osFeature: "/assets/projects/banr/os/OS-FEATURE.png",
  osPipeline: "/assets/projects/banr/os/OS-PIPELINE.png",
  osCreateWo: "/assets/projects/banr/os/OS-DASHBOARD-CREATE-WO.png",
  osTemplateLib: "/assets/projects/banr/os/OS-TEMPLATE-LIBRARY.png",

  // BANR - GLS Creative Studio
  glsHero: "/assets/projects/banr/gls/HERO-AND-SERVICES.png",
  glsFeatured: "/assets/projects/banr/gls/FEATURED-WORK.png",
  glsAbout: "/assets/projects/banr/gls/ABOUT-US.png",
  glsMobileHero: "/assets/projects/banr/gls/MOBILE-HERO.png",
  glsMobileFeatured: "/assets/projects/banr/gls/MOBILE-FEATURED-WORK.png",
  glsMobileAbout: "/assets/projects/banr/gls/MOBILE-ABOUT-US.png",

  // BANR - SpiraalBersih
  sprlHero: "/assets/projects/banr/sprl/HERO.png",
  sprlAreas: "/assets/projects/banr/sprl/AREAS.png",
  sprlWhyUs: "/assets/projects/banr/sprl/WHYUS.png",

  // BANR - TPQ Digital
  tpqHome: "/assets/projects/banr/tpq/TPQ-HOME.png",
  tpqHijaiyah: "/assets/projects/banr/tpq/HIJAIYAH-PAGE.png",
  tpqIqro: "/assets/projects/banr/tpq/MODUL-IQRO-PAGE.png",
} as const;

export const PROJECT_ORDER: ProjectKey[] = [
  "astra-3d",
  "lppom",
  "ragdalion-cli",
  "businessos",
  "smartfactor-ai",
  "rdl-fleet",
  "maintenance-sys",
  "tpq-digital",
  "gls-creative",
  "spiraalbersih",
  "belibesar",
  "hermes-store",
  "urbanize",
  "mybooks",
  "quiz-game",
  "sedot-wc",
  "wrkp-food",
  "bobby-dev-v1",
];

export const PROJECTS: Record<ProjectKey, ProjectItem> = {
  "astra-3d": {
    id: "astra-3d",
    code: "RB-01",
    idxLabel: "01 / 18",
    title: "Astra Winteq 3D Showcase",
    shortTitle: "Astra Winteq 3D",
    tag: "/Three.js • WebGL",
    category: "Three.js • WebGL • 3D Visualization",
    year: "2025",
    client: "Astra Otoparts / Winteq",
    role: "Software Engineer, Frontend",
    shortDesc:
      "Browser-based 3D automotive and industrial component showcase built with Three.js.",
    summary:
      "Created an interactive 3D product exploration platform for Astra Otoparts featuring 4-Wheel, 2-Wheel, and Non-Automotive categories, QR code part lookup, multilingual UI, and detailed component inspection.",
    outcome: "57+ 3D Components",
    deliverables: ["Three.js", "WebGL", "Next.js", "TypeScript"],
    primaryImage: ASSETS.astra3d,
    images: [ASSETS.astra3d],
  },
  lppom: {
    id: "lppom",
    code: "RB-02",
    idxLabel: "02 / 18",
    title: "Halal Certification Digitalization (LPPOM)",
    shortTitle: "LPPOM Digital Platform",
    tag: "/Enterprise • RBAC",
    category: "Enterprise Web App • RBAC",
    year: "2025",
    client: "LPPOM Indonesia",
    role: "Software Engineer, Frontend",
    shortDesc:
      "Large-scale enterprise platform uniting 11 integrated certification and operational modules.",
    summary:
      "Developed an integrated enterprise system for LPPOM Indonesia supporting 11 interconnected modules across employee administration, scheduling, finance, invoicing, ticketing, overtime, and learning management with Role-Based Access Control.",
    outcome: "11 Integrated Modules",
    deliverables: ["React", "TypeScript", "RBAC", "Real-Time Chat"],
    primaryImage: ASSETS.lppom,
    images: [ASSETS.lppom, ASSETS.lppomLogo],
  },
  "ragdalion-cli": {
    id: "ragdalion-cli",
    code: "RB-03",
    idxLabel: "03 / 18",
    title: "Ragdalion Design System & CLI",
    shortTitle: "Ragdalion CLI",
    tag: "/Design System • CLI",
    category: "UI Component Library • CLI",
    year: "2025",
    client: "Ragdalion Technology",
    role: "Software Engineer, Frontend",
    shortDesc:
      "Reusable React component ecosystem and configurable templates distributed via custom CLI and npm.",
    summary:
      "Established a source-code distribution CLI (@ragdalion/cli) and documentation portal for React 18+ and Tailwind CSS projects, enabling teams to initialize design tokens and install modular UI components with zero lock-in.",
    outcome: "Cross-Project Adoption",
    deliverables: ["CLI Tooling", "npm Package", "Next.js", "Design System"],
    primaryImage: ASSETS.ragdalionCli,
    images: [ASSETS.ragdalionCli],
  },
  businessos: {
    id: "businessos",
    code: "RB-04",
    idxLabel: "04 / 18",
    title: "BusinessOS - Website Builder & CMS",
    shortTitle: "BusinessOS",
    tag: "/SaaS • Builder",
    category: "SaaS Platform • Visual Builder",
    year: "2026",
    client: "BusinessOS",
    role: "Full-Stack Frontend Engineer",
    shortDesc:
      "All-in-one visual website builder, headless CMS, template library, and multi-workspace dashboard.",
    summary:
      "Built an editorial SaaS platform combining a drag-and-drop visual website editor, multi-workspace onboarding, headless CMS, analytics overview, and a tiered template library for architecture, corporate, and software teams.",
    outcome: "6 Core Modules",
    deliverables: ["Next.js", "Workspace UI", "Template Library", "CMS"],
    primaryImage: ASSETS.osHero,
    images: [
      ASSETS.osHero,
      ASSETS.osOverview,
      ASSETS.osFeature,
      ASSETS.osPipeline,
      ASSETS.osCreateWo,
      ASSETS.osTemplateLib,
    ],
  },
  "smartfactor-ai": {
    id: "smartfactor-ai",
    code: "RB-05",
    idxLabel: "05 / 18",
    title: "SmartFactorAI - OCR & CCTV Platform",
    shortTitle: "SmartFactorAI",
    tag: "/AI • Computer Vision",
    category: "AI Integration • OCR • 3D",
    year: "2026",
    client: "Ragdalion Technology",
    role: "Software Engineer, Frontend",
    shortDesc:
      "Industrial AI portal combining OCR document extraction, CCTV analytics, 3D overview, and map monitoring.",
    summary:
      "Implemented an all-in-one AI and Computer Vision POC portal featuring document upload and structured JSON/Word OCR extraction, CCTV monitoring, interactive 3D machine overview, map views, and role-based access.",
    outcome: "100% Structured OCR",
    deliverables: ["OCR Workflow", "CCTV UI", "Three.js", "Role Access"],
    primaryImage: ASSETS.smartfactorAi,
    images: [ASSETS.smartfactorAi],
  },
  "rdl-fleet": {
    id: "rdl-fleet",
    code: "RB-06",
    idxLabel: "06 / 18",
    title: "RDL Fleet Management Dashboard",
    shortTitle: "RDL Fleet",
    tag: "/IoT • Fleet Telemetry",
    category: "IoT Dashboard • Mapping",
    year: "2026",
    client: "Ragdalion Technology",
    role: "Software Engineer, Frontend",
    shortDesc:
      "Real-time vehicle tracking, fuel/battery monitoring, and Leaflet map telemetry console.",
    summary:
      "Developed an industrial fleet operations dashboard displaying vehicle status tables, live OpenStreetMap location drawers, odometer and engine hour telemetry, fuel efficiency, and maintenance alert timelines.",
    outcome: "Live Map Telemetry",
    deliverables: ["React", "TypeScript", "Leaflet Map", "IoT Alerts"],
    primaryImage: ASSETS.rdlFleet,
    images: [ASSETS.rdlFleet],
  },
  "maintenance-sys": {
    id: "maintenance-sys",
    code: "RB-07",
    idxLabel: "07 / 18",
    title: "Maintenance Monitoring System",
    shortTitle: "Maintenance System",
    tag: "/Industrial • Analytics",
    category: "Industrial Analytics • Dashboard",
    year: "2026",
    client: "Ragdalion Technology",
    role: "Software Engineer, Frontend",
    shortDesc:
      "Manufacturing maintenance console tracking spare part costs by production area and usage ratios.",
    summary:
      "Built a multi-view maintenance and spare-part analytics system covering corrective vs. preventive ratios, area cost breakdowns across production lines, approval workflows, scheduling, and inventory tracking.",
    outcome: "Real-Time Cost Tracking",
    deliverables: ["Data Visualization", "Inventory UI", "Approvals", "React"],
    primaryImage: ASSETS.maintenance,
    images: [ASSETS.maintenance],
  },
  "tpq-digital": {
    id: "tpq-digital",
    code: "RB-08",
    idxLabel: "08 / 18",
    title: "TPQ Digital - Interactive Quran Learning",
    shortTitle: "TPQ Digital",
    tag: "/EdTech • AI Assistant",
    category: "EdTech Web App • Learning",
    year: "2026",
    client: "TPQ Digital",
    role: "Fullstack Developer",
    shortDesc:
      "Interactive Hijaiyah and Iqra learning platform with audio playback, quizzes, and AI assistant.",
    summary:
      "Built a friendly Quranic learning web application featuring daily streak and point tracking, interactive Hijaiyah letter cards with audio pronunciation and quizzes, Iqra Jilid 1-6 modules, and an AI tutor named Ustadz Zaki.",
    outcome: "6 Iqra Modules",
    deliverables: ["Interactive Modules", "Audio Playback", "AI Chat", "Next.js"],
    primaryImage: ASSETS.tpqHome,
    images: [ASSETS.tpqHome, ASSETS.tpqHijaiyah, ASSETS.tpqIqro],
  },
  "gls-creative": {
    id: "gls-creative",
    code: "RB-09",
    idxLabel: "09 / 18",
    title: "GLS Creative Studio Showcase",
    shortTitle: "GLS Creative",
    tag: "/Web Design • Agency",
    category: "Creative Agency • Responsive Web",
    year: "2026",
    client: "GLS Studio",
    role: "Frontend & UI Engineer",
    shortDesc:
      "Modern agency landing page presenting web development, UI/UX, mobile apps, and featured portfolio grids.",
    summary:
      "Crafted a responsive creative agency showcase with pastel gradient hero storytelling, six core service cards, an asymmetric featured work gallery, agency metrics, and dedicated mobile navigation flows.",
    outcome: "Desktop & Mobile UI",
    deliverables: ["Next.js", "Responsive Layout", "Service Grid", "Motion"],
    primaryImage: ASSETS.glsHero,
    images: [
      ASSETS.glsHero,
      ASSETS.glsFeatured,
      ASSETS.glsAbout,
      ASSETS.glsMobileHero,
      ASSETS.glsMobileFeatured,
      ASSETS.glsMobileAbout,
    ],
  },
  spiraalbersih: {
    id: "spiraalbersih",
    code: "RB-10",
    idxLabel: "10 / 18",
    title: "SpiraalBersih - Pipe & Drain Service",
    shortTitle: "SpiraalBersih",
    tag: "/Landing Page • Local Service",
    category: "Service Platform • Conversion UI",
    year: "2026",
    client: "SpiraalBersih",
    role: "Frontend Developer",
    shortDesc:
      "High-conversion landing page for spiral drain cleaning across Greater Jakarta with WhatsApp booking.",
    summary:
      "Designed and developed a clean, conversion-oriented web platform highlighting non-destructive spiral pipe technology, Jabodetabek area availability cards, and instant WhatsApp technician dispatch CTAs.",
    outcome: "8 Coverage Zones",
    deliverables: ["Next.js", "Tailwind CSS", "WhatsApp CTA", "SEO Layout"],
    primaryImage: ASSETS.sprlHero,
    images: [ASSETS.sprlHero, ASSETS.sprlAreas, ASSETS.sprlWhyUs],
  },
  belibesar: {
    id: "belibesar",
    code: "RB-11",
    idxLabel: "11 / 18",
    title: "BeliBesar B2B Commerce Platform",
    shortTitle: "BeliBesar B2B",
    tag: "/E-Commerce • Full-Stack",
    category: "B2B Marketplace • Full-Stack",
    year: "2025",
    client: "BeliBesar",
    role: "Full-Stack Developer",
    shortDesc:
      "Group-buying B2B marketplace dashboard tracking products, active orders, deliveries, and distributors.",
    summary:
      "Built core frontend and backend integrations for a B2B group-buying platform using React, Node.js, MongoDB, GraphQL, Socket.IO, and Midtrans payment gateway with distributor and producer analytics.",
    outcome: "End-to-End B2B Flow",
    deliverables: ["React", "GraphQL", "Midtrans", "Socket.IO"],
    primaryImage: ASSETS.belibesar,
    images: [ASSETS.belibesar],
  },
  "hermes-store": {
    id: "hermes-store",
    code: "RB-12",
    idxLabel: "12 / 18",
    title: "Hermes Store Luxury E-Commerce",
    shortTitle: "Hermes Store",
    tag: "/E-Commerce • UI",
    category: "E-Commerce • Storefront",
    year: "2025",
    client: "Personal / Portfolio Project",
    role: "Full-Stack Developer",
    shortDesc:
      "Editorial luxury fashion storefront featuring curated category grids, account management, and checkout.",
    summary:
      "Implemented a clean luxury fashion e-commerce web application built with React, TypeScript, Tailwind CSS, and PostgreSQL, showcasing curated collections across shoes, leather goods, silk, and fragrances.",
    outcome: "8 Product Categories",
    deliverables: ["React", "TypeScript", "Tailwind CSS", "PostgreSQL"],
    primaryImage: ASSETS.hermesStore,
    images: [ASSETS.hermesStore],
  },
  urbanize: {
    id: "urbanize",
    code: "RB-13",
    idxLabel: "13 / 18",
    title: "Urbanize - Civic Issue Tracker",
    shortTitle: "Urbanize",
    tag: "/Community • Full-Stack",
    category: "Civic Platform • Full-Stack",
    year: "2025",
    client: "Hacktiv8 / Community Project",
    role: "Full-Stack Developer",
    shortDesc:
      "Crowdsourced urban infrastructure reporting platform with photo evidence, voting, and status tracking.",
    summary:
      "Architected a community civic reporting app where citizens submit infrastructure issues with photo galleries, upvote reports, propose solutions, and track verification and resolution timelines in real time.",
    outcome: "Real-Time Civic Feed",
    deliverables: ["React", "Node.js", "PostgreSQL", "Socket.IO"],
    primaryImage: ASSETS.urbanize,
    images: [ASSETS.urbanize],
  },
  mybooks: {
    id: "mybooks",
    code: "RB-14",
    idxLabel: "14 / 18",
    title: "MyBooks Library Catalog",
    shortTitle: "MyBooks Library",
    tag: "/Web App • Catalog",
    category: "Digital Library • Web App",
    year: "2025",
    client: "Hacktiv8 Project",
    role: "Full-Stack Developer",
    shortDesc:
      "Digital book library and storefront supporting free and paid reading titles with search and user accounts.",
    summary:
      "Built a minimalist digital book library web application featuring cover grid browsing, free and paid IDR pricing badges, search filtering, and live chat assistance powered by React, TypeScript, and PostgreSQL.",
    outcome: "Full Catalog Search",
    deliverables: ["React", "TypeScript", "Sequelize", "PostgreSQL"],
    primaryImage: ASSETS.mybooksLibrary,
    images: [ASSETS.mybooksLibrary],
  },
  "quiz-game": {
    id: "quiz-game",
    code: "RB-15",
    idxLabel: "15 / 18",
    title: "Real-Time Multiplayer Quiz",
    shortTitle: "Quiz Game",
    tag: "/Real-Time • Socket.IO",
    category: "Multiplayer Web App • Socket.IO",
    year: "2025",
    client: "Hacktiv8 Project",
    role: "Frontend & Real-Time Engineer",
    shortDesc:
      "Live timed quiz game with synchronized rooms, countdown timers, and dynamic player leaderboards.",
    summary:
      "Developed a playful paper-textured live quiz application featuring 15-second question timers, synchronized multiplayer rooms via Socket.IO, instant answer locking, and real-time score updates.",
    outcome: "Synchronized Rooms",
    deliverables: ["React", "Socket.IO", "Redis", "Zustand"],
    primaryImage: ASSETS.quizGame,
    images: [ASSETS.quizGame],
  },
  "sedot-wc": {
    id: "sedot-wc",
    code: "RB-16",
    idxLabel: "16 / 18",
    title: "Sedot WC Mandala - Service Web",
    shortTitle: "Sedot WC Mandala",
    tag: "/Service Web • Next.js",
    category: "On-Demand Service • Web App",
    year: "2025",
    client: "Mandala Service",
    role: "Full-Stack Developer",
    shortDesc:
      "24/7 Jakarta sanitation service website with operational coverage highlights and direct consultation.",
    summary:
      "Built a responsive service website for Sedot WC Mandala serving all DKI Jakarta regions with clear service highlights, regional navigation, and floating phone/WhatsApp/location consultation shortcuts.",
    outcome: "5,000+ Customers Served",
    deliverables: ["Next.js", "TypeScript", "Tailwind CSS", "Responsive UI"],
    primaryImage: ASSETS.sedotWc,
    images: [ASSETS.sedotWc],
  },
  "wrkp-food": {
    id: "wrkp-food",
    code: "RB-17",
    idxLabel: "17 / 18",
    title: "WRKP - Culinary Recommendation App",
    shortTitle: "WRKP Foodie Finder",
    tag: "/PHP • Laravel",
    category: "Recommendation System • Web",
    year: "2023",
    client: "Thesis / Academic Project",
    role: "Full-Stack Developer",
    shortDesc:
      "Collaborative-filtering culinary web app recommending food and drinks based on user ratings.",
    summary:
      "Developed a Laravel and MySQL recommendation web application using collaborative filtering to personalize beverage and dining suggestions by category, pricing, and user review history.",
    outcome: "Personalized Filtering",
    deliverables: ["PHP", "Laravel", "MySQL", "Bootstrap"],
    primaryImage: ASSETS.wrkpFood,
    images: [ASSETS.wrkpFood],
  },
  "bobby-dev-v1": {
    id: "bobby-dev-v1",
    code: "RB-18",
    idxLabel: "18 / 18",
    title: "Bobby.Dev Portfolio V1",
    shortTitle: "Bobby.Dev V1",
    tag: "/Portfolio • Framer Motion",
    category: "Personal Brand • Interactive Web",
    year: "2025",
    client: "Personal Project",
    role: "Software Engineer",
    shortDesc:
      "Previous personal portfolio featuring kinetic typography, ambient code-error background, and 3D stack.",
    summary:
      "Designed and built an earlier personal portfolio site in Next.js, TypeScript, Framer Motion, and Three.js with interactive project cards, magnetic cursor tilting, and resume download integration.",
    outcome: "Interactive Showcase",
    deliverables: ["Next.js", "Framer Motion", "Three.js", "Tailwind CSS"],
    primaryImage: ASSETS.bobbyDevV1,
    images: [ASSETS.bobbyDevV1],
  },
};

export interface TechStackItem {
  id:
    | "react"
    | "nextjs"
    | "typescript"
    | "threejs"
    | "vuejs"
    | "nodejs"
    | "go"
    | "dotnet"
    | "graphql"
    | "postgres"
    | "mongodb"
    | "tailwind";
  name: string;
  role: string;
  sub: string;
}

export const TECH_STACK: TechStackItem[] = [
  {
    id: "react",
    name: "REACT.JS",
    role: "01 / 12 • Frontend Library",
    sub: "React & React Native",
  },
  {
    id: "nextjs",
    name: "NEXT.JS",
    role: "02 / 12 • Fullstack Framework",
    sub: "SSR & App Router",
  },
  {
    id: "typescript",
    name: "TYPESCRIPT",
    role: "03 / 12 • Language & Types",
    sub: "JavaScript (ES6+)",
  },
  {
    id: "threejs",
    name: "THREE.JS",
    role: "04 / 12 • 3D Visualization",
    sub: "WebGL & Models",
  },
  {
    id: "vuejs",
    name: "VUE.JS",
    role: "05 / 12 • Frontend Framework",
    sub: "Reactive UI",
  },
  {
    id: "nodejs",
    name: "NODE.JS",
    role: "06 / 12 • Backend Runtime",
    sub: "Express & REST API",
  },
  {
    id: "go",
    name: "GOLANG",
    role: "07 / 12 • Systems Language",
    sub: "Concurrent Services",
  },
  {
    id: "dotnet",
    name: "C# / .NET",
    role: "08 / 12 • Enterprise Backend",
    sub: "ASP.NET & .NET",
  },
  {
    id: "graphql",
    name: "GRAPHQL",
    role: "09 / 12 • Typed API",
    sub: "Apollo Client & Server",
  },
  {
    id: "postgres",
    name: "POSTGRESQL",
    role: "10 / 12 • Relational DB",
    sub: "SQL & Sequelize",
  },
  {
    id: "mongodb",
    name: "MONGODB",
    role: "11 / 12 • NoSQL & Cache",
    sub: "MongoDB & Redis",
  },
  {
    id: "tailwind",
    name: "TAILWIND CSS",
    role: "12 / 12 • Design Systems",
    sub: "UI & CLI Tooling",
  },
];

export interface SkillGroup {
  category: string;
  items: string[];
}

export const CV_SKILL_GROUPS: SkillGroup[] = [
  {
    category: "Languages",
    items: [
      "JavaScript (ES6+)",
      "TypeScript",
      "Go",
      "PHP",
      "C#",
      "SQL",
      "HTML5",
      "CSS3",
    ],
  },
  {
    category: "Front-End",
    items: [
      "React.js",
      "Next.js",
      "Vue.js",
      "React Native",
      "Redux",
      "Zustand",
      "Apollo Client",
      "Tailwind CSS",
      "Bootstrap",
      "Three.js",
      "WebGL",
    ],
  },
  {
    category: "Back-End",
    items: [
      "Node.js",
      "Express.js",
      "ASP.NET",
      ".NET",
      "GraphQL",
      "Apollo Server",
      "REST API",
      "Sequelize",
    ],
  },
  {
    category: "Databases",
    items: ["PostgreSQL", "MongoDB", "Redis"],
  },
  {
    category: "Tools & Specializations",
    items: [
      "Git",
      "GitHub",
      "GitLab",
      "npm",
      "Vite",
      "Postman",
      "CLI Development",
      "API Documentation",
      "OCR",
      "Computer Vision",
      "AI Integration",
    ],
  },
];

export interface ExperienceItem {
  role: string;
  company: string;
  companyShort: string;
  location: string;
  period: string;
  current?: boolean;
  description: string;
  tags: string[];
}

export const EXPERIENCE_ROADMAP: ExperienceItem[] = [
  {
    role: "Software Engineer, Frontend",
    company: "Ragdalion Technology (IoT & Data Cloud Manufacturing)",
    companyShort: "Ragdalion Technology",
    location: "Indonesia",
    period: "Aug. 2025 - Present",
    current: true,
    description:
      "Developed the 11-module LPPOM Indonesia enterprise system with RBAC, reusable design systems with CLI/npm distribution, Three.js/WebGL 3D product showcases, real-time IoT dashboards, and AI/Computer Vision POCs (OCR & CCTV analytics).",
    tags: ["React.js", "Next.js", "Three.js", "TypeScript", "OCR & AI"],
  },
  {
    role: "Student Software Engineer, Full-Stack",
    company: "Hacktiv8 Indonesia",
    companyShort: "Hacktiv8 Indonesia",
    location: "Jakarta, Indonesia",
    period: "Dec. 2024 - Apr. 2025",
    description:
      "Completed an intensive Full-Stack JavaScript Immersive Program focused on architecting, building, and deploying end-to-end web applications with modern frontend and backend frameworks.",
    tags: ["JavaScript", "React.js", "Node.js", "PostgreSQL", "GraphQL"],
  },
  {
    role: "Bachelor of Information Technology",
    company: "Universitas Darma Persada",
    companyShort: "Univ. Darma Persada",
    location: "Jakarta, Indonesia",
    period: "Jun. 2016 - Mar. 2023",
    description:
      "Earned a Bachelor of Information Technology degree in Jakarta, grounding software engineering fundamentals, relational databases, and web application development.",
    tags: ["Information Technology", "SQL", "PHP", "Web Systems"],
  },
];

export const PAGE_TRANSITION_LABELS: Record<PageRoute, string> = {
  home: "RABS®",
  about: "ABOUT",
  work: "WORK",
  "tech-stack": "TECH STACK",
  contact: "CONTACT",
};
