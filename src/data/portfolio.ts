export type PageRoute = 'home' | 'about' | 'work' | 'tech-stack' | 'contact';

export type ProjectKey = 'zentix' | 'kinetik' | 'solis' | 'monolith' | 'aura' | 'forma';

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
  bobbyCutout:
    'https://lh3.googleusercontent.com/aida/ALJJyrDXPmJbCzAwRMLolI56kPZbY3V_SwkXCye0WIeH-b10he0lfPpyEWw9j6o1ACKkyxniDn_1e8sfFpZE2e2Tf6v1NSKNBDG6F93PFK1BzxeYAy69Dlid7Rh2Q-ANSd7GGfGQ7Wif9zP-e2LLgKRL8LyJwIsMXYWcs4s08nItXL5IAVDvJ2TRFs0X89krxs9llWc_Vau07ZQoSNzFLSzJkJsCPA3zMq3Te42JwOviB41eLkIbO24u',
  bobbyAvatar:
    'https://lh3.googleusercontent.com/aida/ALJJyrAxBQHaVDROR-Uw7rTalQenpWLZI4i7OgD-Drej_Jqtq3k_XmCKTw9swQc6squBlFAZx3A-7OHwlPe2y9SZbDqigExbY36f_1Jx93KRjjmGhCRCgPva2JaotLjkBjEIV2GSYfrMPyZ4sF14wpA_yOsnqQ5THtVXnKdPK9pGkwGisWQ-KNDyLJWjXkXCqLU5o4rq-LGOjuo-8Dqj9uE0UZ4SWwfMTh0OIekt5R0zoNqHYEmpkGxk0b_BgC4',
  zentix:
    'https://lh3.googleusercontent.com/aida/ALJJyrDTPXcVrmF5DrqylxeIyqYl8Rp7BP656HEGqNJrwYd5XBAVVuXIJioP2bF1mVydJVgEiUP1Ji8sTJtaPyFMMnYgrf36CnEE0kgowXbUVU5ZERB4--l3jnCr7JbZZFknXfzNxd_SUz81ZrJIqowvMFIoF90eSW5MIB_98fxxpgU4ycRgBZodHQlBa18Vqjr47mGSrLbr6kCTLBJLmsAJ-7gqkvXjMb3c7Slr0N5Ide5Gw_HuXGscW5-a',
  solis:
    'https://lh3.googleusercontent.com/aida/ALJJyrCZVW_rDs0117upud5_b0DQ15jy0g9ibSL35Y62Q5Uzc5NgdPz_JGtsQ9XxGXs2AsRuv3GO8wYcuHQ26HlH9UQiqvQ1F-A_j0heq8dWjuuSpPihIHflF-eWJkhm5cRqsDJlqdfgB9ILmTM65bzXA42nRy9i7W1tMlNnrvZaX-t-2PGexNBxg10iiUoLB2j7dKuwbEtX8HyU5EbWY0FwrmjkdbJ_WUc61FySbvpP2YZiRtLmE7EW',
  aura:
    'https://lh3.googleusercontent.com/aida/ALJJyrDUZgaYMCSqXULRMAmVCCy-FsB3cMI24dXAwJ4igDQLEW6Hbp85jmSKuB_YXYgZ_nNm_D6NtkJg-XzVGKGfo88x_MQGxka-pucEomwG6VjHgGLfwfiQtqoj8HOTThbvlX-QzBe-KnxicHOCOW556qyL0e5HQPO1O_haH08WDLjGD_cs_J2KSCtC5gSBr-xY5x659nAG8UiLpysrvDPrs1GDdTVmXzD8YpJUz79WELvJDgG1ToU',
  forma:
    'https://lh3.googleusercontent.com/aida/ALJJyrDfntqL1G2Xkih-pYQvxuHkDDeA5t8ArpgZ7Z8l95s6Y7fHkYI41N_6ocZmnckgE3BMybvBu4s30im9T08BXVMYLQah0bwEZauwUXxp_-0Ecx_31K8HuemNAaEbfYPa2IUM9GxJQ5ivl1BD9qRDpKzj-tve2pnqiOSZqFQZkgarmPPHCmGCvaQD9mqQV57ESFE3X8Nfa0qmG_qmh2lUpzKLy1gz7rvpLEr9JAc5Hc5E2U2vbDE8eA',
  kinetik:
    'https://lh3.googleusercontent.com/aida/ALJJyrAt7PAWvghiIaVqs1HEv2w2ZSmn9ZEDoGu6uAcmHpn7VYu6yWMndQUo-UrG_6ihOxANvVIOd9o2VNOyTZ7IzoJASzc0Avdhl-zlOikV7UPJsvLMYd4UrqI_VZCaYbTb5YzaEcHVCi7XqfE-P5gfbxzFdlYhRqCkP0KUqtq0flzYXfbCmQOlDgfqojwN4EUY0CP6EN4pOUypfzhlbtyHoAtcbRbr0JQfrD_mz_NVD8jVd6WhNfFJ0JbK0w',
  monolith:
    'https://lh3.googleusercontent.com/aida/ALJJyrBCIcFZEhs7OjVGk8dMbFBog_D_0M-L7BAnVpi6SFGh5zhJ1cS3qzbzVpMP9CPSsgsYe9ClEo2eY0X-VSCXMj-xhPN7dKXknh9ctpnyAQhB0i_Cg4z1l2SAyYz6QJy2lz0ptFWDZzoifB8HGXhIjn602Zr3mcexxk-JJKkFiHq50loH295bRpEdG9VoTxReIZIhtW3461l727INZf5wl3S8hoNHWERnh_wzR4js_VryV00m3lae9-uAL_4',
} as const;

export const PROJECT_ORDER: ProjectKey[] = ['zentix', 'kinetik', 'solis', 'monolith', 'aura', 'forma'];

export const PROJECTS: Record<ProjectKey, ProjectItem> = {
  zentix: {
    id: 'zentix',
    code: 'KS26-01',
    idxLabel: '01 / 06',
    title: 'Zentix Audio Configurator',
    shortTitle: 'Zentix Audio',
    tag: '/Web Design • Hardware',
    category: 'Web Design • Hardware',
    year: '2026',
    client: 'Zentix Labs',
    role: 'Lead UI/UX',
    shortDesc: 'Interactive modular hardware showcase and customizer.',
    summary:
      'Interactive modular hardware showcase and customizer allowing musicians to preview anodized finishes, knob layouts, and signal routing before ordering.',
    outcome: '+38% Pre-orders',
    deliverables: ['UX Architecture', 'Configurator UI', 'Design Tokens'],
    primaryImage: ASSETS.zentix,
    images: [ASSETS.zentix, ASSETS.aura, ASSETS.forma, ASSETS.kinetik],
  },
  kinetik: {
    id: 'kinetik',
    code: 'KS26-02',
    idxLabel: '02 / 06',
    title: 'Kinetik Treasury Workspace',
    shortTitle: 'Kinetik Treasury',
    tag: '/Product UI • Fintech',
    category: 'Product UI • Fintech',
    year: '2026',
    client: 'Kinetik Financial',
    role: 'Lead Product Designer',
    shortDesc: 'Multi-currency cashflow dashboard and approval engine for finance teams.',
    summary:
      'Multi-currency cashflow dashboard and approval engine designed for finance teams, cutting daily reconciliation time by 42%.',
    outcome: '-42% Task Time',
    deliverables: ['Product Strategy', 'Design System', 'Data Viz'],
    primaryImage: ASSETS.kinetik,
    images: [ASSETS.kinetik, ASSETS.forma, ASSETS.zentix, ASSETS.solis],
  },
  solis: {
    id: 'solis',
    code: 'KS26-03',
    idxLabel: '03 / 06',
    title: 'Solis Lighting Control',
    shortTitle: 'Solis Control',
    tag: '/Mobile App • IoT',
    category: 'Mobile App • IoT',
    year: '2025',
    client: 'Solis Architectural',
    role: 'Mobile Designer',
    shortDesc: 'Tactile circadian scene controller with gesture-based dimming.',
    summary:
      'Tactile circadian scene controller for architectural studios with gesture-based dimming and room presets.',
    outcome: '4.9★ Rating',
    deliverables: ['iOS & Android UI', 'Gesture Prototype', 'IoT Pairing'],
    primaryImage: ASSETS.solis,
    images: [ASSETS.solis, ASSETS.aura, ASSETS.monolith, ASSETS.zentix],
  },
  monolith: {
    id: 'monolith',
    code: 'KS26-04',
    idxLabel: '04 / 06',
    title: 'Monolith Living Atelier',
    shortTitle: 'Monolith Atelier',
    tag: '/Web Design • E-Commerce',
    category: 'Web Design • E-Commerce',
    year: '2025',
    client: 'Monolith Atelier',
    role: 'Art Direction & UI',
    shortDesc: 'Editorial lookbook and bespoke stone/timber material selector.',
    summary:
      'Editorial lookbook and bespoke stone/timber material selector built for an architectural furniture house.',
    outcome: '2.4× Depth',
    deliverables: ['Editorial Web', 'Material Selector', 'Storefront'],
    primaryImage: ASSETS.monolith,
    images: [ASSETS.monolith, ASSETS.forma, ASSETS.solis, ASSETS.aura],
  },
  aura: {
    id: 'aura',
    code: 'KS26-05',
    idxLabel: '05 / 06',
    title: 'Aura Spatial Equalizer',
    shortTitle: 'Aura Spatial EQ',
    tag: '/Mobile App • Audio',
    category: 'Mobile App • Audio',
    year: '2026',
    client: 'Aura Acoustics',
    role: 'Product Designer',
    shortDesc: 'Spatial room-calibration and tactile acoustic equalizer mobile app.',
    summary:
      'Spatial room-calibration and tactile acoustic equalizer mobile app crafted for hi-fi studio monitors.',
    outcome: '94% Retention',
    deliverables: ['iOS UI', 'Motion System', 'Audio Controls'],
    primaryImage: ASSETS.aura,
    images: [ASSETS.aura, ASSETS.solis, ASSETS.zentix, ASSETS.forma],
  },
  forma: {
    id: 'forma',
    code: 'KS26-06',
    idxLabel: '06 / 06',
    title: 'Forma Design Token Studio',
    shortTitle: 'Forma Tokens',
    tag: '/Design System • Tooling',
    category: 'Design System • Tooling',
    year: '2025',
    client: 'Forma Systems',
    role: 'Design Lead',
    shortDesc: 'Editorial multi-brand typography and semantic color token workspace.',
    summary:
      'Editorial multi-brand typography and semantic color token workspace connecting Figma variables directly to production CSS.',
    outcome: '3× Faster Handoff',
    deliverables: ['Token Architecture', 'Web App UI', 'Documentation'],
    primaryImage: ASSETS.forma,
    images: [ASSETS.forma, ASSETS.kinetik, ASSETS.monolith, ASSETS.zentix],
  },
};

export interface TechStackItem {
  id:
    | 'react'
    | 'nextjs'
    | 'typescript'
    | 'nodejs'
    | 'postgres'
    | 'docker'
    | 'python'
    | 'go'
    | 'graphql'
    | 'k8s'
    | 'aws'
    | 'tailwind';
  name: string;
  role: string;
  sub: string;
}

export const TECH_STACK: TechStackItem[] = [
  { id: 'react', name: 'REACT', role: '01 / 12 • Frontend Library', sub: 'UI Architecture' },
  { id: 'nextjs', name: 'NEXT.JS', role: '02 / 12 • Fullstack Framework', sub: 'SSR & Edge' },
  { id: 'typescript', name: 'TYPESCRIPT', role: '03 / 12 • Type Safety', sub: 'Strict Scale' },
  { id: 'nodejs', name: 'NODE.JS', role: '04 / 12 • Server Runtime', sub: 'Async I/O' },
  { id: 'postgres', name: 'POSTGRES', role: '05 / 12 • Relational DB', sub: 'ACID Data' },
  { id: 'docker', name: 'DOCKER', role: '06 / 12 • Containers', sub: 'Reproducible' },
  { id: 'python', name: 'PYTHON', role: '07 / 12 • AI & Backend', sub: 'FastAPI / ML' },
  { id: 'go', name: 'GOLANG', role: '08 / 12 • Systems API', sub: 'Concurrency' },
  { id: 'graphql', name: 'GRAPHQL', role: '09 / 12 • Typed API', sub: 'Schema Mesh' },
  { id: 'k8s', name: 'KUBERNETES', role: '10 / 12 • Orchestration', sub: 'Auto-Scale' },
  { id: 'aws', name: 'AWS CLOUD', role: '11 / 12 • Infrastructure', sub: 'Global Edge' },
  { id: 'tailwind', name: 'TAILWIND', role: '12 / 12 • Design Tokens', sub: 'Atomic UI' },
];

export interface ExperienceItem {
  role: string;
  company: string;
  companyShort: string;
  period: string;
  current?: boolean;
  description: string;
  tags: string[];
}

export const EXPERIENCE_ROADMAP: ExperienceItem[] = [
  {
    role: 'Product & Fullstack Engineer',
    company: 'Kanso® Studio',
    companyShort: 'Kanso® Studio',
    period: '2024 — Present',
    current: true,
    description:
      'Architecting editorial web experiences, interactive 3D interfaces, and production Next.js & Go platforms.',
    tags: ['Next.js', 'GSAP', 'Go'],
  },
  {
    role: 'Lead Product Engineer',
    company: 'Kinetik Financial',
    companyShort: 'Kinetik Financial',
    period: '2021 — 2024',
    description:
      'Led multi-currency treasury UI systems, real-time WebSocket data grids, and design token pipelines.',
    tags: ['React', 'TypeScript', 'PostgreSQL'],
  },
  {
    role: 'Fullstack & UI/UX Developer',
    company: 'Vektor Digital Labs',
    companyShort: 'Vektor Labs',
    period: '2019 — 2021',
    description:
      'Built high-conversion SaaS dashboards, GraphQL APIs, and containerized cloud deployments.',
    tags: ['Node.js', 'GraphQL', 'Docker'],
  },
];

export const PAGE_TRANSITION_LABELS: Record<PageRoute, string> = {
  home: 'KANSO®',
  about: 'ABOUT',
  work: 'WORK',
  'tech-stack': 'TECH STACK',
  contact: 'CONTACT',
};
