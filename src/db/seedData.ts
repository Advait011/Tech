export const DEFAULT_SITE_SETTINGS = {
  key: 'main',
  brandName: 'SALAR TECH MEDIA',
  logoImageUrl: '',
  heroHeadline: 'Creative Intelligence in\nEvery Pixel',
  heroSubheadline:
    "No matter the industry you're in, or the asset you need, we can design it for you",
  heroCtaText: 'START A PROJECT',
  heroVideoUrl: 'https://brandyfy.in/storage/2026/08/brandyfyhero.mp4',
  heroFallbackImage: '/src/assets/images/hero_reel_neon_studio_1795371930335.jpg',
  whatsappNumber: '',
  whatsappPrefill:
    'Hello SALAR TECH MEDIA team, I would like to discuss a new digital project.',
  contactEmail: 'hello@salartechmedia.com',
  contactPhone: '',
  officeAddress: 'India · Serving Brands Worldwide',
  socialLinksJson: JSON.stringify([
    { label: 'Instagram', url: 'https://instagram.com' },
    { label: 'LinkedIn', url: 'https://linkedin.com' },
    { label: 'Behance', url: 'https://behance.net' },
    { label: 'X', url: 'https://x.com' },
  ]),
  statsJson: JSON.stringify([
    {
      id: 'experience',
      value: '6+',
      label: 'Years of Digital Experience',
      note: 'Design, engineering & growth marketing',
    },
    {
      id: 'projects',
      value: '120+',
      label: 'Projects Delivered',
      note: 'Websites, identities & digital products',
    },
    {
      id: 'services',
      value: '06',
      label: 'Core Creative Services',
      note: 'Web, Brand, Social, Paid Ads, SEO & Apps',
    },
    {
      id: 'response',
      value: '24h',
      label: 'Project Onboarding',
      note: 'Preliminary scope & consultation response',
    },
  ]),
  seoTitle: 'SALAR TECH MEDIA — Creative Digital Agency & Web Studio',
  seoDescription:
    'SALAR TECH MEDIA crafts modern websites, brand identities, mobile applications, social media campaigns, SEO, and paid advertising systems.',
  seoCanonical: '',
};

export const DEFAULT_SERVICES = [
  {
    slug: 'website-design-development',
    numberLabel: '01',
    title: 'Website Design & Development',
    shortDescription:
      'High-converting, modern, responsive websites built around your brand identity, speed, and business goals.',
    fullDescription:
      'We architect bespoke digital flagships that merge clean minimalist aesthetics with high-performance engineering. From startup launch pages to comprehensive business websites, every build is mobile-responsive, fast-loading, and SEO-ready.',
    imageUrl: '/src/assets/images/salar_work_web_1795363243572.jpg',
    deliverablesJson: JSON.stringify([
      'Custom UI/UX Direction & Responsive Layout',
      'Free Domain & Hosting Setup (1 Year)',
      'WhatsApp, Lead Forms & Social Integration',
      'Speed Optimization & Technical SEO Setup',
      'Google Analytics, Search Console & CMS Control',
    ]),
    timeline: '5–12 Days',
    sortOrder: 1,
  },
  {
    slug: 'social-media-marketing',
    numberLabel: '02',
    title: 'Social Media & Content Marketing',
    shortDescription:
      'Strategic content creation, channel positioning, and structured campaigns built to grow trust and engagement.',
    fullDescription:
      'We replace inconsistent posting with a disciplined creative ecosystem. From audience research and content pillars to art-directed carousels, short-form video, and campaign management, your channels finally look and feel like a real brand.',
    imageUrl: '/src/assets/images/salar_work_campaign_1795363146776.jpg',
    deliverablesJson: JSON.stringify([
      'Platform Planning & Audience Research',
      'Content Pillars & Brand Positioning',
      'Art-Directed Visual Posts & Carousels',
      'Short-Form Video & Reel Production',
      'Monthly Growth & Engagement Reporting',
    ]),
    timeline: 'Monthly Retainer',
    sortOrder: 2,
  },
  {
    slug: 'performance-marketing-advertising',
    numberLabel: '03',
    title: 'Paid Ads (Meta & Google Ads)',
    shortDescription:
      'Targeted, performance-focused advertising campaigns across Google and Meta engineered to generate qualified leads.',
    fullDescription:
      'We bring structured clarity to paid acquisition—combining scroll-stopping ad creative with sharp audience targeting, conversion tracking, retargeting funnels, and transparent ad spend reporting.',
    imageUrl: '/src/assets/images/service_paid_ads_1795370623847.jpg',
    deliverablesJson: JSON.stringify([
      'Google Search, Display & Meta Ads Architecture',
      'Retargeting Funnels & Audience Segmentation',
      'High-Converting Ad Creative & Copy Variations',
      'Pixel, GA4 & Conversion Attribution Tracking',
      'Transparent Weekly Spend & ROI Reviews',
    ]),
    timeline: 'Launch in 5 Days',
    sortOrder: 3,
  },
  {
    slug: 'branding-creative-design',
    numberLabel: '04',
    title: 'Branding & Identity',
    shortDescription:
      'Distinctive logos, color psychology, typography systems, packaging, and visual guidelines that make businesses memorable.',
    fullDescription:
      'Strategy-driven brand design goes far beyond surface decoration. We craft cohesive visual identities—logos, color systems, typography, social creative kits, packaging, and marketing collaterals—that communicate quality and build lasting trust.',
    imageUrl: '/src/assets/images/salar_work_brand_1795363146886.jpg',
    deliverablesJson: JSON.stringify([
      'Brand Strategy & Visual Positioning',
      'Primary Logo, Symbol & Monogram System',
      'Color Psychology, Typography & Visual Language',
      'Packaging Design & Marketing Collaterals',
      'Complete Brand Guidelines & Source Files',
    ]),
    timeline: '2–3 Weeks',
    sortOrder: 4,
  },
  {
    slug: 'app-development',
    numberLabel: '05',
    title: 'App & Product Design (UI/UX)',
    shortDescription:
      'User-focused mobile applications and custom digital products built for clean usability and business scalability.',
    fullDescription:
      'From real-time logistics tracking apps to all-in-one SaaS management dashboards, we design and engineer intuitive mobile and web applications with resilient backends and smooth user experiences.',
    imageUrl: '/src/assets/images/salar_work_app_1795363159166.jpg',
    deliverablesJson: JSON.stringify([
      'Product Discovery & Interactive Wireframes',
      'Mobile & Web Application UI/UX Systems',
      'Scalable API, Database & Auth Engineering',
      'Real-Time Dashboards & Workflow Automation',
      'QA Testing, Deployment & Post-Launch Support',
    ]),
    timeline: '3–8 Weeks',
    sortOrder: 5,
  },
  {
    slug: 'seo-digital-growth',
    numberLabel: '06',
    title: 'SEO Services',
    shortDescription:
      'Keyword research, site architecture, speed performance, and Google Business optimization to scale organic traffic.',
    fullDescription:
      'Long-term search visibility comes from clean technical foundations and buyer-focused content. We optimize metadata, site architecture, Core Web Vitals, local Google Business profiles, and indexability for compounding inbound growth.',
    imageUrl: '/src/assets/images/service_seo_growth_1795370633733.jpg',
    deliverablesJson: JSON.stringify([
      'Comprehensive Keyword & Competitor Research',
      'Website Architecture & Technical SEO Audit',
      'Metadata, On-Page Copy & Schema Optimization',
      'Google Business Profile & Local SEO Growth',
      'Search Console Indexing & Ranking Reports',
    ]),
    timeline: 'Ongoing Growth',
    sortOrder: 6,
  },
];

export const DEFAULT_PROJECTS = [
  {
    slug: 'bloom-money',
    title: 'Bloom Money',
    clientName: 'Bloom Money',
    category: 'Website Design',
    shortDescription:
      'Digital product design and web experience focused on modern financial solutions and intuitive community onboarding.',
    fullDescription:
      'Crafted as a clean, high-trust digital flagship for modern community finance, pairing sharp typographic hierarchy, clear product storytelling, and responsive interaction design across mobile and desktop.',
    challenge:
      'Financial platforms often overwhelm first-time users with dense jargon and fragmented onboarding flows that reduce trust and sign-up completion.',
    solution:
      'We structured a minimalist, high-contrast product interface with simplified visual cues, streamlined onboarding architecture, and crisp micro-interactions.',
    imageUrl: '/src/assets/images/project_bloom_money_1795370636778.jpg',
    videoUrl: '/media/work-bloom-money.mp4',
    deliverablesJson: JSON.stringify([
      'Digital Product Design',
      'UI/UX Architecture',
      'Responsive Web Development',
      'Design System',
    ]),
    year: '2026',
    sortOrder: 1,
  },
  {
    slug: 'ship-track',
    title: 'Ship Track',
    clientName: 'Ship Track Logistics',
    category: 'App Development',
    shortDescription:
      'Mobile application built for real-time shipment tracking, live delivery milestones, and fleet visibility.',
    fullDescription:
      'A sleek, fast mobile product engineered for dispatch teams and recipients to track live parcel status, delivery checkpoints, and route analytics without interface clutter.',
    challenge:
      'Logistics teams and customers needed instant real-time shipment visibility on mobile screens without digging through slow legacy portals.',
    solution:
      'Designed a tactile dark-mode mobile experience featuring live status timelines, instant parcel lookup, and high-legibility delivery cards.',
    imageUrl: '/src/assets/images/project_ship_track_1795370637885.jpg',
    videoUrl: '/media/work-ship-track.mp4',
    deliverablesJson: JSON.stringify([
      'Mobile App UI/UX',
      'Real-Time Tracking Flows',
      'Interactive Prototypes',
      'Cross-Platform Engineering',
    ]),
    year: '2026',
    sortOrder: 2,
  },
  {
    slug: 'gig-desk',
    title: 'Gig Desk',
    clientName: 'Gig Desk Platform',
    category: 'Branding',
    shortDescription:
      'All-in-one management dashboard and brand system designed for organizing gigs, tours, venues, and automated payroll.',
    fullDescription:
      'Combining bold visual identity with operational software UX, Gig Desk unifies event scheduling, venue logistics, artist rosters, and automated payouts in a single connected platform.',
    challenge:
      'Live event managers previously juggled spreadsheets, chat threads, and manual invoices across multiple disconnected tools.',
    solution:
      'Built a cohesive brand identity and structured web dashboard uniting schedules, venue briefs, and payroll tracking into one streamlined command center.',
    imageUrl: '/src/assets/images/project_gig_desk_1795370618901.jpg',
    videoUrl: '/media/work-gig-desk.mp4',
    deliverablesJson: JSON.stringify([
      'Brand Identity System',
      'SaaS Dashboard UI/UX',
      'Workflow Architecture',
      'Marketing Collaterals',
    ]),
    year: '2026',
    sortOrder: 3,
  },
  {
    slug: 'villa-vault',
    title: 'Villa Vault',
    clientName: 'Villa Vault Retreats',
    category: 'Creative Campaigns',
    shortDescription:
      'Luxury villa booking website and visual campaign crafted for cinematic storytelling and effortless reservation flow.',
    fullDescription:
      'An editorial hospitality platform uniting immersive architectural imagery, intuitive property discovery, and high-converting booking enquiries across desktop and mobile.',
    challenge:
      'High-end property portfolios often lose luxury positioning when hosted on generic booking templates with cluttered navigation.',
    solution:
      'Developed an atmospheric dark-editorial booking experience with uncluttered visual framing, instant enquiry routing, and mobile-first speed.',
    imageUrl: '/src/assets/images/project_villa_vault_1795370616177.jpg',
    videoUrl: '/media/work-villa-vault.mp4',
    deliverablesJson: JSON.stringify([
      'Luxury Web Design',
      'Booking UX Architecture',
      'Campaign Art Direction',
      'SEO & Speed Optimization',
    ]),
    year: '2026',
    sortOrder: 4,
  },
];

export const DEFAULT_PRICING_PLANS = [
  {
    category: 'Website Development',
    planName: 'Starter Website',
    priceLabel: '₹6,999 / project',
    duration: '5–7 Days Delivery',
    description:
      'Built for businesses that need a professional, credible online starting point with clean mobile performance.',
    featuresJson: JSON.stringify([
      'Up to 5 custom website pages',
      'Mobile-responsive custom layout',
      'Free domain & hosting for 1 year',
      'Contact form, WhatsApp & social integration',
      'Basic SEO setup & speed optimization',
      '2 structured revision rounds',
    ]),
    isHighlighted: false,
    isSamplePrice: false,
    sortOrder: 1,
  },
  {
    category: 'Website Development',
    planName: 'Business Website',
    priceLabel: '₹14,999 / project',
    duration: '7–12 Days Delivery',
    description:
      'Complete business website crafted to showcase services, attract qualified enquiries, and convert visitors.',
    featuresJson: JSON.stringify([
      'Up to 10 custom website pages',
      'Premium custom conversion-focused design',
      'Free domain & hosting for 1 year',
      'Lead generation forms & WhatsApp integration',
      'SEO setup, Google Analytics & Search Console',
      'Blog setup & 3 revision rounds',
    ]),
    isHighlighted: true,
    isSamplePrice: false,
    sortOrder: 2,
  },
  {
    category: 'Website Development',
    planName: 'Premium Website',
    priceLabel: '₹24,999 / project',
    duration: '12–18 Days Delivery',
    description:
      'Advanced interactive digital experience with customized sections, motion choreography, and lead workflows.',
    featuresJson: JSON.stringify([
      'Up to 15 bespoke website pages',
      'Premium custom design & interactive motion',
      'Free domain & hosting for 1 year',
      'Advanced lead generation & CRM forms',
      'WhatsApp, analytics & custom integrations',
      'Advanced technical SEO & priority support',
    ]),
    isHighlighted: false,
    isSamplePrice: false,
    sortOrder: 3,
  },
  {
    category: 'Social Media Management',
    planName: 'Social Growth System',
    priceLabel: 'Custom Quote / mo',
    duration: 'Monthly Retainer',
    description:
      'Strategic content planning, cohesive visual design, and structured publishing tailored to your audience.',
    featuresJson: JSON.stringify([
      'Platform planning & content pillar strategy',
      'Art-directed visual posts & carousel suites',
      'Short-form video & reel editing',
      'Caption copywriting & publishing calendar',
      'Monthly audience & engagement insights',
    ]),
    isHighlighted: true,
    isSamplePrice: false,
    sortOrder: 4,
  },
  {
    category: 'Branding',
    planName: 'Complete Brand Identity',
    priceLabel: 'Custom Quote',
    duration: '2–3 Weeks',
    description:
      'End-to-end visual identity built to establish authority across web, social media, packaging, and print.',
    featuresJson: JSON.stringify([
      'Primary logo, monogram & grid system',
      'Color psychology & typography rules',
      'Social media creative kit & templates',
      'Packaging & marketing collateral design',
      'Full brand guidelines & vector source files',
    ]),
    isHighlighted: false,
    isSamplePrice: false,
    sortOrder: 5,
  },
  {
    category: 'Performance Marketing',
    planName: 'Paid Ads & SEO Growth',
    priceLabel: 'Custom Quote / mo',
    duration: 'Ongoing Growth',
    description:
      'Structured Meta Ads, Google Ads, and SEO execution designed to drive consistent inbound leads and measurable ROI.',
    featuresJson: JSON.stringify([
      'Google Ads & Meta Ads campaign management',
      'Retargeting funnels & ad creative variations',
      'Keyword research & on-page SEO optimization',
      'Google Business Profile & local search growth',
      'Transparent ad spend & conversion tracking',
    ]),
    isHighlighted: false,
    isSamplePrice: false,
    sortOrder: 6,
  },
];

export const DEFAULT_TESTIMONIALS = [
  {
    clientName: 'Rahul Sharma',
    company: 'Business Owner',
    role: 'Founder',
    review:
      'The new website looks premium, feels fast, and has made our brand look far more professional from the very first impression.',
    rating: 5,
    service: 'Website Development',
    avatarUrl: '',
  },
  {
    clientName: 'Sanya Mehta',
    company: 'Entrepreneur',
    role: 'Founder',
    review:
      'SALAR TECH MEDIA helped us bring our branding, content, and digital presence together into one connected system.',
    rating: 5,
    service: 'Branding & Web Systems',
    avatarUrl: '',
  },
  {
    clientName: 'Arjun Mehta',
    company: 'Consumer Brand',
    role: 'Founder',
    review:
      'Our social media finally started looking like a real brand—with sharper visual consistency, clearer communication, and stronger engagement.',
    rating: 5,
    service: 'Social Media Marketing',
    avatarUrl: '',
  },
  {
    clientName: 'Vikram Das',
    company: 'Growth Enterprise',
    role: 'Director',
    review:
      'They brought real structure to our paid ad campaigns, sharpening our targeting and giving us transparent tracking across every campaign.',
    rating: 5,
    service: 'Paid Advertising',
    avatarUrl: '',
  },
];

export const DEFAULT_FAQS = [
  {
    category: 'Services',
    question: 'What services does SALAR TECH MEDIA offer?',
    answer:
      'We provide end-to-end digital solutions under one roof: Website Design & Development, Branding & Identity, Social Media & Content Marketing, Paid Advertising (Meta & Google Ads), SEO Services, and Mobile App & Product Design (UI/UX).',
    sortOrder: 1,
  },
  {
    category: 'Pricing',
    question: 'How much does a website cost?',
    answer:
      'Our transparent website packages start from ₹6,999 for a Starter Website (up to 5 pages), ₹14,999 for a Business Website (up to 10 pages with blog, analytics, and lead forms), and ₹24,999 for a Premium Website (up to 15 pages with advanced interactions).',
    sortOrder: 2,
  },
  {
    category: 'Project Duration',
    question: 'How long does a project take to complete?',
    answer:
      'Starter Websites are typically delivered in 5 to 7 days, Business Websites take 7 to 12 days, and larger custom web platforms, mobile apps, or comprehensive brand identity systems span 2 to 6 weeks depending on scope.',
    sortOrder: 3,
  },
  {
    category: 'Website Development',
    question: 'Are domain, hosting, and mobile responsiveness included?',
    answer:
      'Yes. All our standard website packages include mobile-responsive custom design, free domain and hosting setup for the first year, WhatsApp and lead form integration, basic SEO setup, and speed optimization.',
    sortOrder: 4,
  },
  {
    category: 'Social Media & Ads',
    question: 'Do you manage both social media content and paid advertising?',
    answer:
      'Yes. We align content strategy, visual creatives, Meta Ads, and Google Ads into a single connected growth system with transparent conversion tracking and clear reporting.',
    sortOrder: 5,
  },
  {
    category: 'SEO',
    question: 'How does your SEO service improve search visibility?',
    answer:
      'We combine keyword research, clean website architecture, metadata optimization, Core Web Vitals speed tuning, Google Search Console indexing, and Google Business Profile optimization to drive compounding organic traffic.',
    sortOrder: 6,
  },
  {
    category: 'Branding',
    question: 'What is included in a brand identity project?',
    answer:
      'Brand identity packages cover logo design, color psychology, typography systems, visual language, social media creative kits, packaging or marketing collaterals, and full vector source files.',
    sortOrder: 7,
  },
  {
    category: 'Contact',
    question: 'How quickly do you respond once I submit a project enquiry?',
    answer:
      'Submit your project requirements through our Start a Project form or contact us directly. Our team responds within 24 hours to schedule a consultation and outline a clear scope and timeline.',
    sortOrder: 8,
  },
];

export const DEFAULT_MEDIA_ASSETS = [
  {
    title: 'SALAR TECH MEDIA Brand Identity Sheet',
    assetType: 'brand_kit',
    category: 'Brand Guidelines',
    fileUrl: '/src/assets/images/salar_work_brand_1795363146886.jpg',
    description:
      'Primary wordmark usage, dark #080808 canvas specifications, #A5FF00 neon lime accent rules, and spacing geometry.',
    isPublicAsset: true,
  },
  {
    title: 'Editorial Web Architecture Lookbook',
    assetType: 'guide',
    category: 'UI Systems',
    fileUrl: '/src/assets/images/salar_work_web_1795363243572.jpg',
    description:
      'Visual reference covering responsive typographic hierarchy, grid proportions, and conversion-focused dark UI patterns.',
    isPublicAsset: true,
  },
  {
    title: 'Studio Production & Neon Architectural Reel Frame',
    assetType: 'image',
    category: 'Studio Photography',
    fileUrl: '/src/assets/images/hero_reel_neon_studio_1795371930335.jpg',
    description:
      'High-resolution dark agency studio interior with recessed neon-lime architectural lighting approved for press and brand kits.',
    isPublicAsset: true,
  },
  {
    title: 'Campaign Print & Digital Typography Kit',
    assetType: 'guide',
    category: 'Creative Direction',
    fileUrl: '/src/assets/images/salar_work_campaign_1795363146776.jpg',
    description:
      'Reference kit illustrating monochrome campaign framing, lookbook layouts, and social media ratio specs.',
    isPublicAsset: true,
  },
];
