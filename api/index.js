import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import express from 'express';
import multer from 'multer';
import pg from 'pg';
import { asc, desc, eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

dotenv.config();

const { Pool } = pg;

// ===================================================
// DRIZZLE SCHEMA (matches src/db/schema.ts)
// ===================================================
const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  role: text('role').notNull().default('viewer'),
  createdAt: timestamp('created_at').defaultNow(),
});

const siteSettings = pgTable('site_settings', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  brandName: text('brand_name').notNull(),
  logoImageUrl: text('logo_image_url').notNull().default(''),
  heroHeadline: text('hero_headline').notNull(),
  heroSubheadline: text('hero_subheadline').notNull(),
  heroCtaText: text('hero_cta_text').notNull(),
  heroVideoUrl: text('hero_video_url').notNull().default(''),
  heroFallbackImage: text('hero_fallback_image').notNull(),
  whatsappNumber: text('whatsapp_number').notNull().default(''),
  whatsappPrefill: text('whatsapp_prefill').notNull(),
  contactEmail: text('contact_email').notNull(),
  contactPhone: text('contact_phone').notNull().default(''),
  officeAddress: text('office_address').notNull(),
  socialLinksJson: text('social_links_json').notNull(),
  statsJson: text('stats_json').notNull(),
  seoTitle: text('seo_title').notNull(),
  seoDescription: text('seo_description').notNull(),
  seoCanonical: text('seo_canonical').notNull().default(''),
  updatedAt: timestamp('updated_at').defaultNow(),
});

const services = pgTable('services', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  numberLabel: text('number_label').notNull(),
  title: text('title').notNull(),
  shortDescription: text('short_description').notNull(),
  fullDescription: text('full_description').notNull(),
  imageUrl: text('image_url').notNull(),
  deliverablesJson: text('deliverables_json').notNull(),
  timeline: text('timeline').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
});

const portfolioProjects = pgTable('portfolio_projects', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  clientName: text('client_name').notNull(),
  category: text('category').notNull(),
  shortDescription: text('short_description').notNull(),
  fullDescription: text('full_description').notNull(),
  challenge: text('challenge').notNull(),
  solution: text('solution').notNull(),
  imageUrl: text('image_url').notNull(),
  videoUrl: text('video_url').notNull().default(''),
  deliverablesJson: text('deliverables_json').notNull(),
  year: text('year').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
});

const pricingPlans = pgTable('pricing_plans', {
  id: serial('id').primaryKey(),
  category: text('category').notNull(),
  planName: text('plan_name').notNull(),
  priceLabel: text('price_label').notNull(),
  duration: text('duration').notNull(),
  description: text('description').notNull(),
  featuresJson: text('features_json').notNull(),
  isHighlighted: boolean('is_highlighted').notNull().default(false),
  isSamplePrice: boolean('is_sample_price').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
});

const testimonials = pgTable('testimonials', {
  id: serial('id').primaryKey(),
  clientName: text('client_name').notNull(),
  company: text('company').notNull(),
  role: text('role').notNull().default(''),
  avatarUrl: text('avatar_url').notNull().default(''),
  service: text('service').notNull(),
  review: text('review').notNull(),
  rating: integer('rating').notNull().default(5),
  createdAt: timestamp('created_at').defaultNow(),
});

const clientLogos = pgTable('client_logos', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  logoUrl: text('logo_url').notNull().default(''),
  websiteUrl: text('website_url').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0),
});

const faqs = pgTable('faqs', {
  id: serial('id').primaryKey(),
  category: text('category').notNull(),
  question: text('question').notNull(),
  answer: text('answer').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
});

const enquiries = pgTable('enquiries', {
  id: serial('id').primaryKey(),
  fullName: text('full_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  companyName: text('company_name').notNull().default(''),
  websiteUrl: text('website_url').notNull().default(''),
  servicesJson: text('services_json').notNull(),
  budget: text('budget').notNull(),
  timeline: text('timeline').notNull(),
  description: text('description').notNull(),
  status: text('status').notNull().default('new'),
  createdAt: timestamp('created_at').defaultNow(),
});

const mediaAssets = pgTable('media_assets', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  assetType: text('asset_type').notNull(),
  category: text('category').notNull(),
  fileUrl: text('file_url').notNull(),
  description: text('description').notNull().default(''),
  isPublicAsset: boolean('is_public_asset').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

const schema = {
  users,
  siteSettings,
  services,
  portfolioProjects,
  pricingPlans,
  testimonials,
  clientLogos,
  faqs,
  enquiries,
  mediaAssets,
};

// ===================================================
// LAZY POSTGRESQL POOL (supports Cloud SQL & remote SSL Postgres)
// ===================================================
function getDb() {
  if (!process.env.SQL_HOST) return null;
  if (!globalThis._vercelPgPool) {
    const host = process.env.SQL_HOST;
    const isUnixSocket = Boolean(host && host.startsWith('/'));
    const useSsl =
      process.env.SQL_SSL === 'true' ||
      (!isUnixSocket && process.env.SQL_SSL !== 'false');

    globalThis._vercelPgPool = new Pool({
      host,
      port: process.env.SQL_PORT ? Number(process.env.SQL_PORT) : undefined,
      user: process.env.SQL_USER,
      password: process.env.SQL_PASSWORD,
      database: process.env.SQL_DB_NAME,
      ssl: useSsl ? { rejectUnauthorized: false } : undefined,
      max: 3,
      connectionTimeoutMillis: 12000,
    });

    globalThis._vercelPgPool.on('error', (err) => {
      console.error('Unexpected SQL pool error:', err);
    });
  }
  return drizzle(globalThis._vercelPgPool, { schema });
}

// ===================================================
// DEFAULT STUDIO CATALOG (fallback when SQL_HOST is unset)
// ===================================================
const DEFAULT_SETTINGS = {
  id: 0,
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
  socialLinks: [
    { label: 'Instagram', url: 'https://instagram.com' },
    { label: 'LinkedIn', url: 'https://linkedin.com' },
    { label: 'Behance', url: 'https://behance.net' },
    { label: 'X', url: 'https://x.com' },
  ],
  stats: [
    { id: 'experience', value: '6+', label: 'Years of Digital Experience', note: 'Design, engineering & growth marketing' },
    { id: 'projects', value: '120+', label: 'Projects Delivered', note: 'Websites, identities & digital products' },
    { id: 'services', value: '06', label: 'Core Creative Services', note: 'Web, Brand, Social, Paid Ads, SEO & Apps' },
    { id: 'response', value: '24h', label: 'Project Onboarding', note: 'Preliminary scope & consultation response' },
  ],
  seoTitle: 'SALAR TECH MEDIA — Creative Digital Agency & Web Studio',
  seoDescription:
    'SALAR TECH MEDIA crafts modern websites, brand identities, mobile applications, social media campaigns, SEO, and paid advertising systems.',
  seoCanonical: '',
};

const DEFAULT_SERVICES = [
  {
    id: 1,
    slug: 'website-design-development',
    numberLabel: '01',
    title: 'Website Design & Development',
    shortDescription: 'High-converting, modern, responsive websites built around your brand identity, speed, and business goals.',
    fullDescription: 'We architect bespoke digital flagships that merge clean minimalist aesthetics with high-performance engineering.',
    imageUrl: '/src/assets/images/salar_work_web_1795363243572.jpg',
    deliverables: ['Custom UI/UX Direction & Responsive Layout', 'Free Domain & Hosting Setup (1 Year)', 'WhatsApp, Lead Forms & Social Integration', 'Speed Optimization & Technical SEO Setup'],
    timeline: '5–12 Days',
    sortOrder: 1,
  },
  {
    id: 2,
    slug: 'social-media-marketing',
    numberLabel: '02',
    title: 'Social Media & Content Marketing',
    shortDescription: 'Strategic content creation, channel positioning, and structured campaigns built to grow trust and engagement.',
    fullDescription: 'We replace inconsistent posting with a disciplined creative ecosystem across short-form video, carousels, and channel growth.',
    imageUrl: '/src/assets/images/salar_work_campaign_1795363146776.jpg',
    deliverables: ['Platform Planning & Audience Research', 'Content Pillars & Brand Positioning', 'Art-Directed Visual Posts & Carousels', 'Short-Form Video & Reel Production'],
    timeline: 'Monthly Retainer',
    sortOrder: 2,
  },
  {
    id: 3,
    slug: 'performance-marketing-advertising',
    numberLabel: '03',
    title: 'Paid Ads (Meta & Google Ads)',
    shortDescription: 'Targeted, performance-focused advertising campaigns across Google and Meta engineered to generate qualified leads.',
    fullDescription: 'We bring structured clarity to paid acquisition—combining scroll-stopping ad creative with sharp targeting and attribution tracking.',
    imageUrl: '/src/assets/images/service_paid_ads_1795370623847.jpg',
    deliverables: ['Google Search, Display & Meta Ads Architecture', 'Retargeting Funnels & Audience Segmentation', 'High-Converting Ad Creative & Copy Variations', 'Pixel, GA4 & Conversion Attribution Tracking'],
    timeline: 'Launch in 5 Days',
    sortOrder: 3,
  },
  {
    id: 4,
    slug: 'branding-creative-design',
    numberLabel: '04',
    title: 'Branding & Identity',
    shortDescription: 'Distinctive logos, color psychology, typography systems, packaging, and visual guidelines that make businesses memorable.',
    fullDescription: 'Strategy-driven brand design covering logos, color systems, typography, social creative kits, packaging, and brand books.',
    imageUrl: '/src/assets/images/salar_work_brand_1795363146886.jpg',
    deliverables: ['Logo Suite & Brand Mark Architecture', 'Color Psychology & Typography System', 'Social Media & Marketing Collateral Kit', 'Packaging & Print-Ready Guidelines'],
    timeline: '1–2 Weeks',
    sortOrder: 4,
  },
  {
    id: 5,
    slug: 'app-development',
    numberLabel: '05',
    title: 'App & Product Design (UI/UX)',
    shortDescription: 'Clean, conversion-focused mobile and web product interfaces crafted for effortless user journeys and retention.',
    fullDescription: 'We design scalable product interfaces, interactive prototypes, and component systems ready for engineering handoff or full-stack delivery.',
    imageUrl: '/src/assets/images/salar_work_app_1795363159166.jpg',
    deliverables: ['User Flows & Interactive Wireframes', 'High-Fidelity Web & Mobile UI Design', 'Design Systems & Component Libraries', 'Full-Stack App Implementation Support'],
    timeline: '3–6 Weeks',
    sortOrder: 5,
  },
  {
    id: 6,
    slug: 'seo-digital-growth',
    numberLabel: '06',
    title: 'SEO Services',
    shortDescription: 'Technical site audits, on-page keyword optimization, and sustainable organic search strategies that rank.',
    fullDescription: 'Structured search visibility backed by clean semantic markup, Core Web Vitals optimization, local SEO, and high-intent content roadmaps.',
    imageUrl: '/src/assets/images/service_seo_growth_1795370633733.jpg',
    deliverables: ['Technical SEO Audit & Core Web Vitals', 'On-Page Architecture & Schema Markup', 'Local SEO & Google Business Optimization', 'Monthly Ranking & Traffic Reporting'],
    timeline: 'Monthly Growth Plan',
    sortOrder: 6,
  },
];

const DEFAULT_PROJECTS = [
  {
    id: 1,
    slug: 'bloom-money',
    title: 'Bloom Money',
    clientName: 'Bloom Money',
    category: 'Website Design',
    shortDescription: 'High-contrast fintech website & product storytelling crafted for a next-generation personal wealth platform.',
    fullDescription: 'We crafted a clean, conversion-driven web flagship for Bloom Money that transforms complex savings and investment workflows into clear visual moments.',
    challenge: 'Communicating trust and institutional clarity while feeling modern, approachable, and mobile-first.',
    solution: 'A disciplined dark-mode editorial interface with modular bento cards, crisp typography, and streamlined onboarding CTAs.',
    imageUrl: '/src/assets/images/project_bloom_money_1795370636778.jpg',
    videoUrl: '/media/work-bloom-money.mp4',
    deliverables: ['Brand Direction', 'Responsive Website', 'Interactive Motion', 'SEO Architecture'],
    year: '2026',
    sortOrder: 1,
  },
  {
    id: 2,
    slug: 'ship-track',
    title: 'Ship Track',
    clientName: 'Ship Track Logistics',
    category: 'App UI/UX',
    shortDescription: 'Real-time freight visibility dashboard and dispatch interface engineered for high-velocity supply chains.',
    fullDescription: 'Ship Track needed a unified dispatch and live parcel-tracking suite built for operations teams managing thousands of daily shipments.',
    challenge: 'Legacy logistics tables caused cognitive fatigue and slowed down exception handling across mobile and desktop.',
    solution: 'A crisp dark-slate telemetry UI with neon status indicators, instant route timelines, and responsive control panels.',
    imageUrl: '/src/assets/images/project_ship_track_1795370637885.jpg',
    videoUrl: '/media/work-ship-track.mp4',
    deliverables: ['Product UI/UX', 'Design System', 'Interactive Prototype', 'Frontend Architecture'],
    year: '2026',
    sortOrder: 2,
  },
  {
    id: 3,
    slug: 'gig-desk',
    title: 'Gig Desk',
    clientName: 'Gig Desk',
    category: 'Branding',
    shortDescription: 'Complete visual identity, web presence, and launch campaign for a creator and freelancer operations hub.',
    fullDescription: 'We built Gig Desk from the ground up with an unmistakable geometric brand mark, modular social kits, and a high-converting landing platform.',
    challenge: 'Standing out in a crowded SaaS productivity category with an identity that resonates with independent creators.',
    solution: 'Bold typographic hierarchy, sharp monochrome surfaces accented with electric lime, and cohesive cross-channel creative.',
    imageUrl: '/src/assets/images/project_gig_desk_1795370618901.jpg',
    videoUrl: '/media/work-gig-desk.mp4',
    deliverables: ['Visual Identity', 'Website Design', 'Social Launch Kit', 'Pitch Deck'],
    year: '2026',
    sortOrder: 3,
  },
  {
    id: 4,
    slug: 'villa-vault',
    title: 'Villa Vault',
    clientName: 'Villa Vault Hospitality',
    category: 'Marketing Campaigns',
    shortDescription: 'Editorial digital showcase and performance booking funnel for a luxury private-villa collection.',
    fullDescription: 'Villa Vault partnered with SALAR TECH MEDIA to elevate direct bookings through cinematic property storytelling and precision Meta & Google Ads.',
    challenge: 'Reducing reliance on third-party booking aggregators while preserving a boutique luxury aesthetic.',
    solution: 'Full-bleed architectural showcase pages paired with instant WhatsApp concierge routing and high-intent search funnels.',
    imageUrl: '/src/assets/images/project_villa_vault_1795370616177.jpg',
    videoUrl: '/media/work-villa-vault.mp4',
    deliverables: ['Editorial Web Flagship', 'Meta & Google Ads', 'Booking Funnel', 'Content Direction'],
    year: '2026',
    sortOrder: 4,
  },
];

const DEFAULT_PRICING = [
  {
    id: 1,
    category: 'Website Development',
    planName: 'Starter Website',
    priceLabel: '₹6,999',
    duration: '/ project',
    description: 'Clean, fast, mobile-friendly website tailored for startups, solo founders, and local businesses launching online.',
    features: ['Up to 5 Custom Responsive Pages', 'Free Domain & Hosting Setup (1 Year)', 'WhatsApp & Contact Form Integration', 'Basic On-Page SEO & Speed Setup', 'Delivery in 5–7 Business Days'],
    isHighlighted: false,
    isSamplePrice: false,
    sortOrder: 1,
  },
  {
    id: 2,
    category: 'Website Development',
    planName: 'Business Website',
    priceLabel: '₹14,999',
    duration: '/ project',
    description: 'Our most popular agency package for growing brands needing bespoke design, CMS control, and lead conversion systems.',
    features: ['Up to 12 Custom Designed Pages', 'Admin CMS & Portfolio Management', 'Free Domain & Hosting Setup (1 Year)', 'Technical SEO, Schema & GA4 Setup', 'Priority Support & 30-Day Post-Launch Care'],
    isHighlighted: true,
    isSamplePrice: false,
    sortOrder: 2,
  },
  {
    id: 3,
    category: 'Website Development',
    planName: 'Premium Website',
    priceLabel: '₹24,999',
    duration: '/ project',
    description: 'Flagship custom web application, e-commerce, or high-motion agency platform engineered for scale and authority.',
    features: ['Unlimited Custom Sections & Dynamic Routes', 'Custom Animations, Showreels & Interactive UI', 'Full-Stack Database, Auth & Custom Integrations', 'Advanced Speed, Security & SEO Architecture', 'Dedicated Founder-Led Direction & 60-Day Support'],
    isHighlighted: false,
    isSamplePrice: false,
    sortOrder: 3,
  },
];

const DEFAULT_TESTIMONIALS = [
  { id: 1, clientName: 'Rahul Sharma', company: 'Bloom Money', role: 'Co-Founder', avatarUrl: '', service: 'Website Design & Development', review: 'SALAR TECH MEDIA completely elevated how investors and users perceive our platform. The clarity, speed, and design restraint delivered immediate conversion gains.', rating: 5, createdAt: null },
  { id: 2, clientName: 'Sanya Mehta', company: 'Villa Vault', role: 'Marketing Head', avatarUrl: '', service: 'Paid Ads & Web Flagship', review: 'From visual direction to Meta and Google lead campaigns, every deliverable felt cohesive and sharply executed. Direct inquiries grew within the very first month.', rating: 5, createdAt: null },
  { id: 3, clientName: 'Arjun Mehta', company: 'Ship Track', role: 'Product Lead', avatarUrl: '', service: 'App & Product Design', review: 'Their UI/UX team untangled our complex freight workflows into a remarkably clean interface our operations staff genuinely love using every day.', rating: 5, createdAt: null },
  { id: 4, clientName: 'Vikram Das', company: 'Gig Desk', role: 'Founder', avatarUrl: '', service: 'Branding & Identity', review: 'No bloated agency theatre—just direct founder-level thinking, fast turnaround, and a visual identity that immediately made us look category-defining.', rating: 5, createdAt: null },
];

const DEFAULT_FAQS = [
  { id: 1, category: 'Website Development', question: 'How long does it take to launch a website?', answer: 'Starter websites typically launch within 5–7 business days, Business websites in 7–12 days, and custom full-stack platforms in 2–4 weeks depending on scope.', sortOrder: 1 },
  { id: 2, category: 'Website Development', question: 'Will I be able to edit text, images, and projects myself?', answer: 'Yes. Every Business and Premium website includes a clean Admin CMS so your team can update copy, portfolio work, pricing, testimonials, and media without touching code.', sortOrder: 2 },
  { id: 3, category: 'Pricing & Process', question: 'Do your packages include domain, hosting, and mobile responsiveness?', answer: 'Yes. Every website we build is engineered mobile-first, speed-optimized, and includes guidance or full setup for domain, SSL, and hosting.', sortOrder: 3 },
  { id: 4, category: 'Growth & Marketing', question: 'Can SALAR TECH MEDIA handle branding, SEO, and paid ads together?', answer: 'Absolutely. Keeping brand identity, web engineering, SEO, and paid campaigns under one roof ensures consistent messaging and higher conversion efficiency.', sortOrder: 4 },
];

const DEFAULT_ASSETS = [
  { id: 1, title: 'SALAR TECH MEDIA Brand Kit', assetType: 'image', category: 'Brand Guidelines', fileUrl: '/src/assets/images/salar_work_brand_1795363146886.jpg', description: 'Logo usage, neon-lime color palette, and typography standards.', isPublicAsset: true, createdAt: null },
  { id: 2, title: 'Web Flagship Lookbook', assetType: 'image', category: 'UI Showcase', fileUrl: '/src/assets/images/salar_work_web_1795363243572.jpg', description: 'Selected high-contrast desktop and mobile web architecture layouts.', isPublicAsset: true, createdAt: null },
];

// ===================================================
// ADMIN CREDENTIAL AUTH (scrypt + timingSafeEqual + HMAC-SHA256)
// ===================================================
const CREDENTIAL_UID = '__local_admin_credential__';
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const EPHEMERAL_SIGNING_KEY = crypto.randomBytes(32);

let inMemoryCredential = null;
const loginAttempts = new Map();
const MAX_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000;

function getConfiguredAdminEmail() {
  return (process.env.ADMIN_EMAIL || 'salartechmedia@gmail.com').trim().toLowerCase();
}

function hasEnvAdminPassword() {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0);
}

function getSigningKey() {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length > 0) {
    return crypto.createHash('sha256').update(process.env.SESSION_SECRET).digest();
  }
  if (hasEnvAdminPassword()) {
    return crypto
      .createHmac('sha256', 'salar-tech-media-admin-session-v1')
      .update(`${getConfiguredAdminEmail()}:${process.env.ADMIN_PASSWORD}`)
      .digest();
  }
  return EPHEMERAL_SIGNING_KEY;
}

function timingSafeEqualString(a, b) {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashPasswordScrypt(password, saltHex) {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function parseStoredRoleHash(raw) {
  if (typeof raw !== 'string' || !raw.startsWith('scrypt:')) return null;
  const parts = raw.split(':');
  if (parts.length !== 3 || !parts[1] || !parts[2]) return null;
  return { salt: parts[1], hash: parts[2] };
}

async function loadClaimedCredential() {
  if (inMemoryCredential) return inMemoryCredential;
  const db = getDb();
  if (!db) return null;
  try {
    const rows = await db.select().from(users).where(eq(users.uid, CREDENTIAL_UID)).limit(1);
    if (rows.length > 0) {
      const parsed = parseStoredRoleHash(rows[0].role);
      if (parsed) {
        inMemoryCredential = {
          email: rows[0].email.toLowerCase(),
          salt: parsed.salt,
          hash: parsed.hash,
        };
        return inMemoryCredential;
      }
    }
  } catch (err) {
    console.warn('Could not load claimed admin credential from DB:', err);
  }
  return null;
}

function issueAdminSessionToken(email) {
  const now = Date.now();
  const payload = {
    sub: 'local-admin',
    email: email.toLowerCase(),
    role: 'admin',
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSigningKey())
    .update(encodedPayload)
    .digest('base64url');
  return `adm1.${encodedPayload}.${signature}`;
}

function verifyAdminSessionToken(token) {
  if (!token || !token.startsWith('adm1.')) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [, encodedPayload, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSigningKey())
    .update(encodedPayload)
    .digest('base64url');
  const sigA = Buffer.from(providedSig, 'utf8');
  const sigB = Buffer.from(expectedSig, 'utf8');
  if (sigA.length !== sigB.length || !crypto.timingSafeEqual(sigA, sigB)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    if (payload.role !== 'admin' || typeof payload.email !== 'string' || Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function checkLoginRateLimit(clientKey) {
  const now = Date.now();
  const entry = loginAttempts.get(clientKey);
  if (!entry || now > entry.resetAt) return { allowed: true };
  if (entry.count >= MAX_ATTEMPTS) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }
  return { allowed: true };
}

function recordFailedLogin(clientKey) {
  const now = Date.now();
  const entry = loginAttempts.get(clientKey);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(clientKey, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing bearer token' });
  }
  const token = authHeader.split('Bearer ')[1];
  const payload = verifyAdminSessionToken(token);
  if (!payload || payload.role !== 'admin') {
    return res.status(401).json({ error: 'Unauthorized: Invalid or expired session token.' });
  }
  req.dbUser = { id: 0, uid: payload.sub, email: payload.email, role: 'admin' };
  return next();
}

// ===================================================
// HELPERS
// ===================================================
function safeJsonParse(raw, fallback) {
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function sanitizeUrl(url) {
  const trimmed = String(url || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

function slugify(val, fallback) {
  const clean = String(val || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return clean || `${fallback}-${Date.now()}`;
}

function requireDb(res) {
  const db = getDb();
  if (!db) {
    res.status(503).json({
      error:
        'PostgreSQL is not connected on Vercel yet. Add SQL_HOST, SQL_USER, SQL_PASSWORD, SQL_DB_NAME, and SQL_SSL=true in Vercel Environment Variables to persist CMS changes.',
    });
    return null;
  }
  return db;
}

// ===================================================
// EXPRESS APPLICATION
// ===================================================
const app = express();
app.set('trust proxy', 1);
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const UPLOADS_DIR = path.resolve('/tmp', 'uploads');
try {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
} catch (err) {
  console.warn('Could not initialize /tmp/uploads:', err);
}

app.use(express.json({ limit: '2mb' }));

const ALLOWED_MIME_EXT = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
};

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
    filename: (_req, file, cb) => {
      const ext = ALLOWED_MIME_EXT[file.mimetype] || '.bin';
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  }),
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_EXT[file.mimetype]) cb(null, true);
    else cb(new Error('Only JPG, PNG, WebP, GIF, MP4, and WebM files are allowed.'));
  },
});

// Static uploads serving with strict path confinement
app.get('/uploads/:filename', (req, res) => {
  const filename = path.basename(req.params.filename);
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
    return res.status(404).json({ error: 'File not found' });
  }
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return res.sendFile(resolved);
});

// Health & SEO
app.get(['/api', '/api/index', '/api/health'], (_req, res) => {
  res.json({
    ok: true,
    dbConfigured: Boolean(process.env.SQL_HOST),
    authConfigured: hasEnvAdminPassword() || Boolean(inMemoryCredential),
    runtime: 'vercel',
  });
});

app.get('/robots.txt', (req, res) => {
  const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /api/',
      `Sitemap: ${baseUrl.replace(/\/$/, '')}/sitemap.xml`,
    ].join('\n')
  );
});

async function getBootstrapPayload() {
  const fallback = {
    settings: DEFAULT_SETTINGS,
    services: DEFAULT_SERVICES,
    projects: DEFAULT_PROJECTS,
    pricing: DEFAULT_PRICING,
    testimonials: DEFAULT_TESTIMONIALS,
    clientLogos: [],
    faqs: DEFAULT_FAQS,
    assets: DEFAULT_ASSETS,
  };

  const db = getDb();
  if (!db) return fallback;

  try {
    const [
      settingsRows,
      serviceRows,
      projectRows,
      pricingRows,
      testimonialRows,
      logoRows,
      faqRows,
      assetRows,
    ] = await Promise.all([
      db.select().from(siteSettings).where(eq(siteSettings.key, 'main')).limit(1),
      db.select().from(services).orderBy(asc(services.sortOrder), asc(services.id)),
      db.select().from(portfolioProjects).orderBy(asc(portfolioProjects.sortOrder), desc(portfolioProjects.id)),
      db.select().from(pricingPlans).orderBy(asc(pricingPlans.sortOrder), asc(pricingPlans.id)),
      db.select().from(testimonials).orderBy(desc(testimonials.id)),
      db.select().from(clientLogos).orderBy(asc(clientLogos.sortOrder), asc(clientLogos.id)),
      db.select().from(faqs).orderBy(asc(faqs.sortOrder), asc(faqs.id)),
      db.select().from(mediaAssets).where(eq(mediaAssets.isPublicAsset, true)).orderBy(desc(mediaAssets.id)),
    ]);

    const s = settingsRows[0];
    return {
      settings: s
        ? {
            id: s.id,
            key: s.key,
            brandName: s.brandName,
            logoImageUrl: s.logoImageUrl,
            heroHeadline: s.heroHeadline,
            heroSubheadline: s.heroSubheadline,
            heroCtaText: s.heroCtaText,
            heroVideoUrl: s.heroVideoUrl,
            heroFallbackImage: s.heroFallbackImage,
            whatsappNumber: s.whatsappNumber,
            whatsappPrefill: s.whatsappPrefill,
            contactEmail: s.contactEmail,
            contactPhone: s.contactPhone,
            officeAddress: s.officeAddress,
            socialLinks: safeJsonParse(s.socialLinksJson, DEFAULT_SETTINGS.socialLinks),
            stats: safeJsonParse(s.statsJson, DEFAULT_SETTINGS.stats),
            seoTitle: s.seoTitle,
            seoDescription: s.seoDescription,
            seoCanonical: s.seoCanonical,
          }
        : DEFAULT_SETTINGS,
      services:
        serviceRows.length > 0
          ? serviceRows.map((r) => ({ ...r, deliverables: safeJsonParse(r.deliverablesJson, []) }))
          : DEFAULT_SERVICES,
      projects:
        projectRows.length > 0
          ? projectRows.map((r) => ({ ...r, deliverables: safeJsonParse(r.deliverablesJson, []) }))
          : DEFAULT_PROJECTS,
      pricing:
        pricingRows.length > 0
          ? pricingRows.map((r) => ({ ...r, features: safeJsonParse(r.featuresJson, []) }))
          : DEFAULT_PRICING,
      testimonials:
        testimonialRows.length > 0
          ? testimonialRows.map((r) => ({ ...r, createdAt: r.createdAt ? r.createdAt.toISOString() : null }))
          : DEFAULT_TESTIMONIALS,
      clientLogos: logoRows,
      faqs: faqRows.length > 0 ? faqRows : DEFAULT_FAQS,
      assets:
        assetRows.length > 0
          ? assetRows.map((r) => ({ ...r, createdAt: r.createdAt ? r.createdAt.toISOString() : null }))
          : DEFAULT_ASSETS,
    };
  } catch (err) {
    console.warn('Bootstrap DB fallback:', err);
    return fallback;
  }
}

app.get('/sitemap.xml', asyncHandler(async (req, res) => {
  const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
  const data = await getBootstrapPayload();
  const staticPaths = ['/', '/about', '/services', '/work', '/pricing', '/assets', '/contact', '/privacy-policy', '/terms-and-conditions'];
  const dynamicPaths = [
    ...data.services.map((s) => `/services/${s.slug}`),
    ...data.projects.map((p) => `/work/${p.slug}`),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...staticPaths, ...dynamicPaths]
    .map((p) => `  <url><loc>${baseUrl}${p}</loc><changefreq>weekly</changefreq></url>`)
    .join('\n')}\n</urlset>`;
  res.type('application/xml').send(xml);
}));

// Public API
app.get('/api/bootstrap', asyncHandler(async (_req, res) => {
  const payload = await getBootstrapPayload();
  res.json(payload);
}));

app.post('/api/enquiries', async (req, res) => {
  const {
    fullName,
    email,
    phone,
    companyName,
    websiteUrl,
    services: selectedServices,
    budget,
    timeline,
    description,
  } = req.body || {};

  if (!fullName || typeof fullName !== 'string' || fullName.trim().length < 2) {
    return res.status(400).json({ error: 'Please provide your full name.' });
  }
  if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }
  if (!phone || typeof phone !== 'string' || phone.replace(/[^0-9]/g, '').length < 7) {
    return res.status(400).json({ error: 'Please provide a valid phone number.' });
  }
  if (!description || typeof description !== 'string' || description.trim().length < 10) {
    return res.status(400).json({ error: 'Please provide a brief project description.' });
  }
  const serviceList = Array.isArray(selectedServices)
    ? selectedServices.filter((s) => typeof s === 'string' && s.trim().length > 0)
    : [];
  if (serviceList.length === 0) {
    return res.status(400).json({ error: 'Please select at least one service.' });
  }

  const db = requireDb(res);
  if (!db) return;

  try {
    const inserted = await db
      .insert(enquiries)
      .values({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        companyName: typeof companyName === 'string' ? companyName.trim() : '',
        websiteUrl: sanitizeUrl(typeof websiteUrl === 'string' ? websiteUrl : ''),
        servicesJson: JSON.stringify(serviceList),
        budget: typeof budget === 'string' && budget.trim() ? budget.trim() : 'Not specified',
        timeline: typeof timeline === 'string' && timeline.trim() ? timeline.trim() : 'Flexible',
        description: description.trim(),
        status: 'new',
      })
      .returning();

    const row = inserted[0];
    return res.status(201).json({
      enquiry: {
        ...row,
        services: safeJsonParse(row.servicesJson, []),
        createdAt: row.createdAt ? row.createdAt.toISOString() : null,
      },
    });
  } catch (err) {
    console.error('Enquiry submit error:', err);
    return res.status(500).json({ error: 'Failed to submit project enquiry.' });
  }
});

// ===================================================
// AUTH ROUTES
// ===================================================
app.get('/api/auth/status', asyncHandler(async (_req, res) => {
  const adminEmail = getConfiguredAdminEmail();
  if (hasEnvAdminPassword()) {
    return res.json({ configured: true, needsSetup: false, adminEmail });
  }
  const claimed = await loadClaimedCredential();
  return res.json({
    configured: Boolean(claimed),
    needsSetup: !claimed,
    adminEmail: claimed?.email || adminEmail,
  });
}));

app.post('/api/auth/setup', asyncHandler(async (req, res) => {
  if (hasEnvAdminPassword()) {
    return res.status(403).json({
      error: 'Admin password is already configured via server environment variables.',
    });
  }
  const existing = await loadClaimedCredential();
  if (existing) {
    return res.status(403).json({
      error: 'Admin password has already been claimed. Please sign in.',
    });
  }

  const expectedEmail = getConfiguredAdminEmail();
  const normalizedEmail = String(req.body?.email || '').trim().toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (normalizedEmail !== expectedEmail) {
    return res.status(400).json({ error: `Use the authorized admin login ID (${expectedEmail}).` });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
  }

  const { salt, hash } = hashPasswordScrypt(password);
  const storedValue = `scrypt:${salt}:${hash}`;

  const db = getDb();
  if (db) {
    try {
      const inserted = await db
        .insert(users)
        .values({ uid: CREDENTIAL_UID, email: normalizedEmail, role: storedValue })
        .onConflictDoNothing({ target: users.uid })
        .returning();
      if (inserted.length === 0) {
        await loadClaimedCredential();
        return res.status(403).json({
          error: 'Admin password has already been claimed. Please sign in.',
        });
      }
    } catch (err) {
      console.warn('Could not persist claimed admin hash to DB:', err);
    }
  }

  inMemoryCredential = { email: normalizedEmail, salt, hash };
  const token = issueAdminSessionToken(normalizedEmail);
  return res.status(201).json({
    token,
    user: { id: 0, uid: 'local-admin', email: normalizedEmail, role: 'admin' },
  });
}));

app.post('/api/auth/login', asyncHandler(async (req, res) => {
  const clientKey = req.ip || 'unknown';
  const rate = checkLoginRateLimit(clientKey);
  if (!rate.allowed) {
    return res.status(429).json({
      error: `Too many failed sign-in attempts. Please wait ${rate.retryAfterSec}s and try again.`,
    });
  }

  const normalizedEmail = String(req.body?.email || '').trim().toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!normalizedEmail || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  if (hasEnvAdminPassword()) {
    const expectedEmail = getConfiguredAdminEmail();
    const okEmail = timingSafeEqualString(normalizedEmail, expectedEmail);
    const okPass = timingSafeEqualString(password, process.env.ADMIN_PASSWORD);
    if (!okEmail || !okPass) {
      recordFailedLogin(clientKey);
      return res.status(401).json({ error: 'Invalid login ID or password.' });
    }
    loginAttempts.delete(clientKey);
    const token = issueAdminSessionToken(expectedEmail);
    return res.json({
      token,
      user: { id: 0, uid: 'local-admin', email: expectedEmail, role: 'admin' },
    });
  }

  const claimed = await loadClaimedCredential();
  if (!claimed) {
    return res.status(403).json({
      error: 'Admin password is not configured yet. Complete first-time setup or set ADMIN_PASSWORD in Vercel Environment Variables.',
    });
  }

  const okEmail = timingSafeEqualString(normalizedEmail, claimed.email);
  const derived = crypto.scryptSync(password, claimed.salt, 64);
  const expectedBuf = Buffer.from(claimed.hash, 'hex');
  const okPass = derived.length === expectedBuf.length && crypto.timingSafeEqual(derived, expectedBuf);
  if (!okEmail || !okPass) {
    recordFailedLogin(clientKey);
    return res.status(401).json({ error: 'Invalid login ID or password.' });
  }

  loginAttempts.delete(clientKey);
  const token = issueAdminSessionToken(claimed.email);
  return res.json({
    token,
    user: { id: 0, uid: 'local-admin', email: claimed.email, role: 'admin' },
  });
}));

app.get('/api/auth/me', requireAdmin, (req, res) => {
  res.json({ user: req.dbUser });
});

// ===================================================
// PROTECTED ADMIN CMS ROUTES
// ===================================================
app.put('/api/admin/settings', requireAdmin, async (req, res) => {
  const db = requireDb(res);
  if (!db) return;
  try {
    const payload = req.body || {};
    const existingRows = await db.select().from(siteSettings).where(eq(siteSettings.key, 'main')).limit(1);
    const current = existingRows[0];
    const values = {
      key: 'main',
      brandName: payload.brandName?.trim() || current?.brandName || DEFAULT_SETTINGS.brandName,
      logoImageUrl: payload.logoImageUrl !== undefined ? sanitizeUrl(payload.logoImageUrl) : (current?.logoImageUrl || ''),
      heroHeadline: payload.heroHeadline?.trim() || current?.heroHeadline || DEFAULT_SETTINGS.heroHeadline,
      heroSubheadline: payload.heroSubheadline?.trim() || current?.heroSubheadline || DEFAULT_SETTINGS.heroSubheadline,
      heroCtaText: payload.heroCtaText?.trim() || current?.heroCtaText || DEFAULT_SETTINGS.heroCtaText,
      heroVideoUrl: payload.heroVideoUrl !== undefined ? sanitizeUrl(payload.heroVideoUrl) : (current?.heroVideoUrl || DEFAULT_SETTINGS.heroVideoUrl),
      heroFallbackImage: payload.heroFallbackImage !== undefined ? sanitizeUrl(payload.heroFallbackImage) || DEFAULT_SETTINGS.heroFallbackImage : (current?.heroFallbackImage || DEFAULT_SETTINGS.heroFallbackImage),
      whatsappNumber: payload.whatsappNumber !== undefined ? String(payload.whatsappNumber).replace(/[^0-9+]/g, '').slice(0, 20) : (current?.whatsappNumber || ''),
      whatsappPrefill: payload.whatsappPrefill !== undefined ? String(payload.whatsappPrefill).trim() : (current?.whatsappPrefill || DEFAULT_SETTINGS.whatsappPrefill),
      contactEmail: payload.contactEmail?.trim() || current?.contactEmail || DEFAULT_SETTINGS.contactEmail,
      contactPhone: payload.contactPhone !== undefined ? String(payload.contactPhone).trim() : (current?.contactPhone || ''),
      officeAddress: payload.officeAddress?.trim() || current?.officeAddress || DEFAULT_SETTINGS.officeAddress,
      socialLinksJson: payload.socialLinks !== undefined ? JSON.stringify(payload.socialLinks) : (current?.socialLinksJson || JSON.stringify(DEFAULT_SETTINGS.socialLinks)),
      statsJson: payload.stats !== undefined ? JSON.stringify(payload.stats) : (current?.statsJson || JSON.stringify(DEFAULT_SETTINGS.stats)),
      seoTitle: payload.seoTitle?.trim() || current?.seoTitle || DEFAULT_SETTINGS.seoTitle,
      seoDescription: payload.seoDescription?.trim() || current?.seoDescription || DEFAULT_SETTINGS.seoDescription,
      seoCanonical: payload.seoCanonical !== undefined ? sanitizeUrl(payload.seoCanonical) : (current?.seoCanonical || ''),
      updatedAt: new Date(),
    };
    const saved = existingRows.length > 0
      ? (await db.update(siteSettings).set(values).where(eq(siteSettings.key, 'main')).returning())[0]
      : (await db.insert(siteSettings).values(values).returning())[0];
    return res.json({
      settings: {
        ...saved,
        socialLinks: safeJsonParse(saved.socialLinksJson, []),
        stats: safeJsonParse(saved.statsJson, []),
      },
    });
  } catch (err) {
    console.error('Save settings error:', err);
    return res.status(500).json({ error: 'Failed to save settings.' });
  }
});

app.get('/api/admin/enquiries', requireAdmin, async (_req, res) => {
  const db = getDb();
  if (!db) return res.json({ enquiries: [] });
  try {
    const rows = await db.select().from(enquiries).orderBy(desc(enquiries.createdAt));
    return res.json({
      enquiries: rows.map((r) => ({
        ...r,
        services: safeJsonParse(r.servicesJson, []),
        createdAt: r.createdAt ? r.createdAt.toISOString() : null,
      })),
    });
  } catch (err) {
    console.error('List enquiries error:', err);
    return res.status(500).json({ error: 'Failed to fetch enquiries.' });
  }
});

app.patch('/api/admin/enquiries/:id', requireAdmin, asyncHandler(async (req, res) => {
  const db = requireDb(res);
  if (!db) return;
  const id = Number(req.params.id);
  const status = String(req.body?.status || '');
  if (!Number.isInteger(id) || !['new', 'in_review', 'contacted', 'archived'].includes(status)) {
    return res.status(400).json({ error: 'Invalid enquiry ID or status' });
  }
  const updated = await db.update(enquiries).set({ status }).where(eq(enquiries.id, id)).returning();
  if (!updated[0]) return res.status(404).json({ error: 'Enquiry not found' });
  return res.json({ enquiry: updated[0] });
}));

app.delete('/api/admin/enquiries/:id', requireAdmin, asyncHandler(async (req, res) => {
  const db = requireDb(res);
  if (!db) return;
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
  await db.delete(enquiries).where(eq(enquiries.id, id));
  return res.json({ ok: true });
}));

app.post('/api/admin/services', requireAdmin, asyncHandler(async (req, res) => {
  const db = requireDb(res);
  if (!db) return;
  const b = req.body || {};
  const inserted = await db
    .insert(services)
    .values({
      slug: slugify(b.slug || b.title, 'service'),
      numberLabel: String(b.numberLabel || '01').trim(),
      title: String(b.title || '').trim(),
      shortDescription: String(b.shortDescription || '').trim(),
      fullDescription: String(b.fullDescription || '').trim(),
      imageUrl: sanitizeUrl(b.imageUrl || ''),
      deliverablesJson: JSON.stringify(Array.isArray(b.deliverables) ? b.deliverables : []),
      timeline: String(b.timeline || '').trim(),
      sortOrder: Number.isFinite(b.sortOrder) ? b.sortOrder : 0,
    })
    .returning();
  return res.status(201).json({ service: inserted[0] });
}));

app.put('/api/admin/services/:id', requireAdmin, asyncHandler(async (req, res) => {
  const db = requireDb(res);
  if (!db) return;
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
  const b = req.body || {};
  const updated = await db
    .update(services)
    .set({
      slug: slugify(b.slug || b.title, 'service'),
      numberLabel: String(b.numberLabel || '01').trim(),
      title: String(b.title || '').trim(),
      shortDescription: String(b.shortDescription || '').trim(),
      fullDescription: String(b.fullDescription || '').trim(),
      imageUrl: sanitizeUrl(b.imageUrl || ''),
      deliverablesJson: JSON.stringify(Array.isArray(b.deliverables) ? b.deliverables : []),
      timeline: String(b.timeline || '').trim(),
      sortOrder: Number.isFinite(b.sortOrder) ? b.sortOrder : 0,
    })
    .where(eq(services.id, id))
    .returning();
  return res.json({ service: updated[0] });
}));

app.delete('/api/admin/services/:id', requireAdmin, asyncHandler(async (req, res) => {
  const db = requireDb(res);
  if (!db) return;
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
  await db.delete(services).where(eq(services.id, id));
  return res.json({ ok: true });
}));

app.post('/api/admin/projects', requireAdmin, asyncHandler(async (req, res) => {
  const db = requireDb(res);
  if (!db) return;
  const b = req.body || {};
  const inserted = await db
    .insert(portfolioProjects)
    .values({
      slug: slugify(b.slug || b.title, 'project'),
      title: String(b.title || '').trim(),
      clientName: String(b.clientName || '').trim(),
      category: String(b.category || 'Website Design').trim(),
      shortDescription: String(b.shortDescription || '').trim(),
      fullDescription: String(b.fullDescription || '').trim(),
      challenge: String(b.challenge || '').trim(),
      solution: String(b.solution || '').trim(),
      imageUrl: sanitizeUrl(b.imageUrl || ''),
      videoUrl: sanitizeUrl(b.videoUrl || ''),
      deliverablesJson: JSON.stringify(Array.isArray(b.deliverables) ? b.deliverables : []),
      year: String(b.year || new Date().getFullYear()).trim(),
      sortOrder: Number.isFinite(b.sortOrder) ? b.sortOrder : 0,
    })
    .returning();
  return res.status(201).json({ project: inserted[0] });
}));

app.put('/api/admin/projects/:id', requireAdmin, asyncHandler(async (req, res) => {
  const db = requireDb(res);
  if (!db) return;
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
  const b = req.body || {};
  const updated = await db
    .update(portfolioProjects)
    .set({
      slug: slugify(b.slug || b.title, 'project'),
      title: String(b.title || '').trim(),
      clientName: String(b.clientName || '').trim(),
      category: String(b.category || 'Website Design').trim(),
      shortDescription: String(b.shortDescription || '').trim(),
      fullDescription: String(b.fullDescription || '').trim(),
      challenge: String(b.challenge || '').trim(),
      solution: String(b.solution || '').trim(),
      imageUrl: sanitizeUrl(b.imageUrl || ''),
      videoUrl: sanitizeUrl(b.videoUrl || ''),
      deliverablesJson: JSON.stringify(Array.isArray(b.deliverables) ? b.deliverables : []),
      year: String(b.year || new Date().getFullYear()).trim(),
      sortOrder: Number.isFinite(b.sortOrder) ? b.sortOrder : 0,
    })
    .where(eq(portfolioProjects.id, id))
    .returning();
  return res.json({ project: updated[0] });
}));

app.delete('/api/admin/projects/:id', requireAdmin, asyncHandler(async (req, res) => {
  const db = requireDb(res);
  if (!db) return;
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
  await db.delete(portfolioProjects).where(eq(portfolioProjects.id, id));
  return res.json({ ok: true });
}));

app.post('/api/admin/pricing', requireAdmin, asyncHandler(async (req, res) => {
  const db = requireDb(res);
  if (!db) return;
  const b = req.body || {};
  const inserted = await db
    .insert(pricingPlans)
    .values({
      category: String(b.category || 'Website Development').trim(),
      planName: String(b.planName || '').trim(),
      priceLabel: String(b.priceLabel || '').trim(),
      duration: String(b.duration || '').trim(),
      description: String(b.description || '').trim(),
      featuresJson: JSON.stringify(Array.isArray(b.features) ? b.features : []),
      isHighlighted: Boolean(b.isHighlighted),
      isSamplePrice: Boolean(b.isSamplePrice),
      sortOrder: Number.isFinite(b.sortOrder) ? b.sortOrder : 0,
    })
    .returning();
  return res.status(201).json({ plan: inserted[0] });
}));

app.put('/api/admin/pricing/:id', requireAdmin, asyncHandler(async (req, res) => {
  const db = requireDb(res);
  if (!db) return;
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
  const b = req.body || {};
  const updated = await db
    .update(pricingPlans)
    .set({
      category: String(b.category || 'Website Development').trim(),
      planName: String(b.planName || '').trim(),
      priceLabel: String(b.priceLabel || '').trim(),
      duration: String(b.duration || '').trim(),
      description: String(b.description || '').trim(),
      featuresJson: JSON.stringify(Array.isArray(b.features) ? b.features : []),
      isHighlighted: Boolean(b.isHighlighted),
      isSamplePrice: Boolean(b.isSamplePrice),
      sortOrder: Number.isFinite(b.sortOrder) ? b.sortOrder : 0,
    })
    .where(eq(pricingPlans.id, id))
    .returning();
  return res.json({ plan: updated[0] });
}));

app.delete('/api/admin/pricing/:id', requireAdmin, asyncHandler(async (req, res) => {
  const db = requireDb(res);
  if (!db) return;
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
  await db.delete(pricingPlans).where(eq(pricingPlans.id, id));
  return res.json({ ok: true });
}));

app.post('/api/admin/testimonials', requireAdmin, asyncHandler(async (req, res) => {
  const db = requireDb(res);
  if (!db) return;
  const b = req.body || {};
  const inserted = await db
    .insert(testimonials)
    .values({
      clientName: String(b.clientName || '').trim(),
      company: String(b.company || '').trim(),
      role: String(b.role || '').trim(),
      avatarUrl: sanitizeUrl(b.avatarUrl || ''),
      service: String(b.service || '').trim(),
      review: String(b.review || '').trim(),
      rating: Math.min(5, Math.max(1, Number(b.rating) || 5)),
    })
    .returning();
  return res.status(201).json({ testimonial: inserted[0] });
}));

app.put('/api/admin/testimonials/:id', requireAdmin, asyncHandler(async (req, res) => {
  const db = requireDb(res);
  if (!db) return;
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
  const b = req.body || {};
  const updated = await db
    .update(testimonials)
    .set({
      clientName: String(b.clientName || '').trim(),
      company: String(b.company || '').trim(),
      role: String(b.role || '').trim(),
      avatarUrl: sanitizeUrl(b.avatarUrl || ''),
      service: String(b.service || '').trim(),
      review: String(b.review || '').trim(),
      rating: Math.min(5, Math.max(1, Number(b.rating) || 5)),
    })
    .where(eq(testimonials.id, id))
    .returning();
  return res.json({ testimonial: updated[0] });
}));

app.delete('/api/admin/testimonials/:id', requireAdmin, asyncHandler(async (req, res) => {
  const db = requireDb(res);
  if (!db) return;
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
  await db.delete(testimonials).where(eq(testimonials.id, id));
  return res.json({ ok: true });
}));

app.post('/api/admin/logos', requireAdmin, asyncHandler(async (req, res) => {
  const db = requireDb(res);
  if (!db) return;
  const b = req.body || {};
  const inserted = await db
    .insert(clientLogos)
    .values({
      name: String(b.name || '').trim(),
      logoUrl: sanitizeUrl(b.logoUrl || ''),
      websiteUrl: sanitizeUrl(b.websiteUrl || ''),
      sortOrder: Number.isFinite(b.sortOrder) ? b.sortOrder : 0,
    })
    .returning();
  return res.status(201).json({ logo: inserted[0] });
}));

app.put('/api/admin/logos/:id', requireAdmin, asyncHandler(async (req, res) => {
  const db = requireDb(res);
  if (!db) return;
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
  const b = req.body || {};
  const updated = await db
    .update(clientLogos)
    .set({
      name: String(b.name || '').trim(),
      logoUrl: sanitizeUrl(b.logoUrl || ''),
      websiteUrl: sanitizeUrl(b.websiteUrl || ''),
      sortOrder: Number.isFinite(b.sortOrder) ? b.sortOrder : 0,
    })
    .where(eq(clientLogos.id, id))
    .returning();
  return res.json({ logo: updated[0] });
}));

app.delete('/api/admin/logos/:id', requireAdmin, asyncHandler(async (req, res) => {
  const db = requireDb(res);
  if (!db) return;
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
  await db.delete(clientLogos).where(eq(clientLogos.id, id));
  return res.json({ ok: true });
}));

app.post('/api/admin/faqs', requireAdmin, asyncHandler(async (req, res) => {
  const db = requireDb(res);
  if (!db) return;
  const b = req.body || {};
  const inserted = await db
    .insert(faqs)
    .values({
      category: String(b.category || 'General').trim(),
      question: String(b.question || '').trim(),
      answer: String(b.answer || '').trim(),
      sortOrder: Number.isFinite(b.sortOrder) ? b.sortOrder : 0,
    })
    .returning();
  return res.status(201).json({ faq: inserted[0] });
}));

app.put('/api/admin/faqs/:id', requireAdmin, asyncHandler(async (req, res) => {
  const db = requireDb(res);
  if (!db) return;
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
  const b = req.body || {};
  const updated = await db
    .update(faqs)
    .set({
      category: String(b.category || 'General').trim(),
      question: String(b.question || '').trim(),
      answer: String(b.answer || '').trim(),
      sortOrder: Number.isFinite(b.sortOrder) ? b.sortOrder : 0,
    })
    .where(eq(faqs.id, id))
    .returning();
  return res.json({ faq: updated[0] });
}));

app.delete('/api/admin/faqs/:id', requireAdmin, asyncHandler(async (req, res) => {
  const db = requireDb(res);
  if (!db) return;
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
  await db.delete(faqs).where(eq(faqs.id, id));
  return res.json({ ok: true });
}));

app.get('/api/admin/assets', requireAdmin, asyncHandler(async (_req, res) => {
  const db = getDb();
  if (!db) return res.json({ assets: DEFAULT_ASSETS });
  const rows = await db.select().from(mediaAssets).orderBy(desc(mediaAssets.id));
  return res.json({
    assets: rows.map((r) => ({ ...r, createdAt: r.createdAt ? r.createdAt.toISOString() : null })),
  });
}));

app.post('/api/admin/upload', requireAdmin, upload.single('file'), asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const fileUrl = `/uploads/${req.file.filename}`;
  const isVideo = req.file.mimetype.startsWith('video/');
  const title = typeof req.body?.title === 'string' && req.body.title.trim() ? req.body.title.trim() : req.file.originalname;
  const category = typeof req.body?.category === 'string' && req.body.category.trim() ? req.body.category.trim() : 'Uploads';
  const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
  const isPublicAsset = req.body?.isPublicAsset === 'true' || req.body?.isPublicAsset === true;

  const db = getDb();
  if (!db) {
    return res.status(201).json({
      fileUrl,
      asset: { id: Date.now(), title, assetType: isVideo ? 'video' : 'image', category, fileUrl, description, isPublicAsset, createdAt: new Date().toISOString() },
    });
  }
  const inserted = await db
    .insert(mediaAssets)
    .values({ title, assetType: isVideo ? 'video' : 'image', category, fileUrl, description, isPublicAsset })
    .returning();
  return res.status(201).json({ fileUrl, asset: inserted[0] });
}));

app.delete('/api/admin/assets/:id', requireAdmin, asyncHandler(async (req, res) => {
  const db = requireDb(res);
  if (!db) return;
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
  await db.delete(mediaAssets).where(eq(mediaAssets.id, id));
  return res.json({ ok: true });
}));

app.use((err, _req, res, _next) => {
  console.error('Unhandled Vercel API error:', err);
  if (res.headersSent) return;
  if (err && (err.name === 'MulterError' || String(err.message || '').startsWith('Only JPG'))) {
    res.status(400).json({ error: err.message || 'Invalid file upload' });
    return;
  }
  res.status(500).json({ error: 'Internal server error' });
});

export default app;
