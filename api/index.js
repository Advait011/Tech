import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

// ===================================================
// ZERO-DEPENDENCY VERCEL SERVERLESS API
// Uses ONLY Node.js built-ins at module load so cold starts
// never crash with FUNCTION_INVOCATION_FAILED on Vercel.
// PostgreSQL (`pg`) is lazily imported only when SQL_HOST is set.
// ===================================================

const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
const FIREBASE_PROJECT_ID = (process.env.FIREBASE_PROJECT_ID || 'phat-builder-fq7xb').trim();
const DEFAULT_ADMIN_EMAILS = ['salartechmedia@gmail.com', 'advaitpadhye19@gmail.com'];

const UPLOADS_DIR = path.resolve('/tmp', 'uploads');
const ALLOWED_MIME_EXT = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
};
const EXT_TO_MIME = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

let cachedCerts = null;
let cachedCertsExpiresAt = 0;

function getAuthorizedAdminEmails() {
  const fromEnv = [process.env.ADMIN_EMAIL || '', process.env.ADMIN_EMAILS || '']
    .join(',')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return Array.from(new Set([...DEFAULT_ADMIN_EMAILS, ...fromEnv]));
}

function isAuthorizedAdminEmail(email) {
  if (!email || typeof email !== 'string') return false;
  return getAuthorizedAdminEmails().includes(email.trim().toLowerCase());
}

async function fetchGooglePublicCerts(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && cachedCerts && now < cachedCertsExpiresAt) {
    return cachedCerts;
  }
  const res = await fetch(GOOGLE_CERTS_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch Google signing certificates (HTTP ${res.status})`);
  }
  const certs = await res.json();
  const cc = res.headers.get('cache-control') || '';
  const match = cc.match(/max-age=(\d+)/i);
  const maxAgeSec = match ? Math.max(60, Number(match[1])) : 3600;
  cachedCerts = certs;
  cachedCertsExpiresAt = now + maxAgeSec * 1000;
  return certs;
}

function decodeBase64UrlJson(segment) {
  return JSON.parse(Buffer.from(segment, 'base64url').toString('utf8'));
}

async function verifyFirebaseIdToken(token) {
  if (!token || typeof token !== 'string') {
    throw new Error('Missing Firebase ID token');
  }
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed token');
  }
  const [encodedHeader, encodedPayload, encodedSignature] = parts;
  const header = decodeBase64UrlJson(encodedHeader);
  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Unsupported token algorithm');
  }

  let certs = await fetchGooglePublicCerts(false);
  let certPem = certs[header.kid];
  if (!certPem) {
    certs = await fetchGooglePublicCerts(true);
    certPem = certs[header.kid];
  }
  if (!certPem) {
    throw new Error('Unknown signing key');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${encodedHeader}.${encodedPayload}`);
  verifier.end();
  const sigBuf = Buffer.from(encodedSignature, 'base64url');
  if (!verifier.verify(certPem, sigBuf)) {
    throw new Error('Invalid token signature');
  }

  const payload = decodeBase64UrlJson(encodedPayload);
  const expectedIssuer = `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`;
  const nowSec = Math.floor(Date.now() / 1000);

  if (payload.aud !== FIREBASE_PROJECT_ID) throw new Error('Audience mismatch');
  if (payload.iss !== expectedIssuer) throw new Error('Issuer mismatch');
  if (!payload.sub || typeof payload.sub !== 'string' || payload.sub.length > 128) {
    throw new Error('Invalid subject');
  }
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) {
    throw new Error('Session token expired');
  }
  if (typeof payload.iat !== 'number' || payload.iat > nowSec + 300) {
    throw new Error('Invalid issue timestamp');
  }
  if (!payload.email || typeof payload.email !== 'string') {
    throw new Error('Token missing email');
  }

  return {
    uid: payload.sub,
    email: payload.email.trim().toLowerCase(),
    email_verified: Boolean(payload.email_verified),
  };
}

// ===================================================
// LAZY POSTGRESQL POOL (supports Vercel Storage POSTGRES_URL,
// Neon/Supabase DATABASE_URL, or SQL_HOST/SQL_USER/SQL_PASSWORD)
// ===================================================
function hasDatabaseConfig() {
  return Boolean(
    process.env.POSTGRES_URL ||
      process.env.POSTGRES_PRISMA_URL ||
      process.env.DATABASE_URL ||
      process.env.SQL_HOST
  );
}

async function ensureSchemaAndSeed(pool) {
  if (globalThis._salarVercelSchemaReady) return;
  if (!globalThis._salarVercelSchemaPromise) {
    globalThis._salarVercelSchemaPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          uid TEXT NOT NULL UNIQUE,
          email TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'viewer',
          created_at TIMESTAMP DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS site_settings (
          id SERIAL PRIMARY KEY,
          key TEXT NOT NULL UNIQUE,
          brand_name TEXT NOT NULL,
          logo_image_url TEXT NOT NULL DEFAULT '',
          hero_headline TEXT NOT NULL,
          hero_subheadline TEXT NOT NULL,
          hero_cta_text TEXT NOT NULL,
          hero_video_url TEXT NOT NULL DEFAULT '',
          hero_fallback_image TEXT NOT NULL,
          whatsapp_number TEXT NOT NULL DEFAULT '',
          whatsapp_prefill TEXT NOT NULL,
          contact_email TEXT NOT NULL,
          contact_phone TEXT NOT NULL DEFAULT '',
          office_address TEXT NOT NULL,
          social_links_json TEXT NOT NULL,
          stats_json TEXT NOT NULL,
          seo_title TEXT NOT NULL,
          seo_description TEXT NOT NULL,
          seo_canonical TEXT NOT NULL DEFAULT '',
          updated_at TIMESTAMP DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS services (
          id SERIAL PRIMARY KEY,
          slug TEXT NOT NULL UNIQUE,
          number_label TEXT NOT NULL,
          title TEXT NOT NULL,
          short_description TEXT NOT NULL,
          full_description TEXT NOT NULL,
          image_url TEXT NOT NULL,
          deliverables_json TEXT NOT NULL,
          timeline TEXT NOT NULL,
          sort_order INTEGER NOT NULL DEFAULT 0
        );
        CREATE TABLE IF NOT EXISTS portfolio_projects (
          id SERIAL PRIMARY KEY,
          slug TEXT NOT NULL UNIQUE,
          title TEXT NOT NULL,
          client_name TEXT NOT NULL,
          category TEXT NOT NULL,
          short_description TEXT NOT NULL,
          full_description TEXT NOT NULL,
          challenge TEXT NOT NULL,
          solution TEXT NOT NULL,
          image_url TEXT NOT NULL,
          video_url TEXT NOT NULL DEFAULT '',
          deliverables_json TEXT NOT NULL,
          year TEXT NOT NULL,
          sort_order INTEGER NOT NULL DEFAULT 0
        );
        CREATE TABLE IF NOT EXISTS pricing_plans (
          id SERIAL PRIMARY KEY,
          category TEXT NOT NULL,
          plan_name TEXT NOT NULL,
          price_label TEXT NOT NULL,
          duration TEXT NOT NULL,
          description TEXT NOT NULL,
          features_json TEXT NOT NULL,
          is_highlighted BOOLEAN NOT NULL DEFAULT FALSE,
          is_sample_price BOOLEAN NOT NULL DEFAULT TRUE,
          sort_order INTEGER NOT NULL DEFAULT 0
        );
        CREATE TABLE IF NOT EXISTS testimonials (
          id SERIAL PRIMARY KEY,
          client_name TEXT NOT NULL,
          company TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT '',
          avatar_url TEXT NOT NULL DEFAULT '',
          service TEXT NOT NULL,
          review TEXT NOT NULL,
          rating INTEGER NOT NULL DEFAULT 5,
          created_at TIMESTAMP DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS client_logos (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          logo_url TEXT NOT NULL DEFAULT '',
          website_url TEXT NOT NULL DEFAULT '',
          sort_order INTEGER NOT NULL DEFAULT 0
        );
        CREATE TABLE IF NOT EXISTS faqs (
          id SERIAL PRIMARY KEY,
          category TEXT NOT NULL,
          question TEXT NOT NULL,
          answer TEXT NOT NULL,
          sort_order INTEGER NOT NULL DEFAULT 0
        );
        CREATE TABLE IF NOT EXISTS enquiries (
          id SERIAL PRIMARY KEY,
          full_name TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT NOT NULL,
          company_name TEXT NOT NULL DEFAULT '',
          website_url TEXT NOT NULL DEFAULT '',
          services_json TEXT NOT NULL,
          budget TEXT NOT NULL,
          timeline TEXT NOT NULL,
          description TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'new',
          created_at TIMESTAMP DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS media_assets (
          id SERIAL PRIMARY KEY,
          title TEXT NOT NULL,
          asset_type TEXT NOT NULL,
          category TEXT NOT NULL,
          file_url TEXT NOT NULL,
          description TEXT NOT NULL DEFAULT '',
          is_public_asset BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT NOW()
        );
      `);

      // Seed defaults once if tables are empty
      const sCount = await pool.query("SELECT id FROM site_settings WHERE key = 'main' LIMIT 1");
      if (sCount.rows.length === 0) {
        await pool.query(
          `INSERT INTO site_settings (
            key, brand_name, logo_image_url, hero_headline, hero_subheadline,
            hero_cta_text, hero_video_url, hero_fallback_image, whatsapp_number,
            whatsapp_prefill, contact_email, contact_phone, office_address,
            social_links_json, stats_json, seo_title, seo_description, seo_canonical
          ) VALUES ('main',$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
          ON CONFLICT (key) DO NOTHING`,
          [
            DEFAULT_SETTINGS.brandName,
            DEFAULT_SETTINGS.logoImageUrl,
            DEFAULT_SETTINGS.heroHeadline,
            DEFAULT_SETTINGS.heroSubheadline,
            DEFAULT_SETTINGS.heroCtaText,
            DEFAULT_SETTINGS.heroVideoUrl,
            DEFAULT_SETTINGS.heroFallbackImage,
            DEFAULT_SETTINGS.whatsappNumber,
            DEFAULT_SETTINGS.whatsappPrefill,
            DEFAULT_SETTINGS.contactEmail,
            DEFAULT_SETTINGS.contactPhone,
            DEFAULT_SETTINGS.officeAddress,
            JSON.stringify(DEFAULT_SETTINGS.socialLinks),
            JSON.stringify(DEFAULT_SETTINGS.stats),
            DEFAULT_SETTINGS.seoTitle,
            DEFAULT_SETTINGS.seoDescription,
            DEFAULT_SETTINGS.seoCanonical,
          ]
        );
      }

      const svcCount = await pool.query('SELECT id FROM services LIMIT 1');
      if (svcCount.rows.length === 0) {
        for (const s of DEFAULT_SERVICES) {
          await pool.query(
            `INSERT INTO services (slug, number_label, title, short_description, full_description, image_url, deliverables_json, timeline, sort_order)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (slug) DO NOTHING`,
            [s.slug, s.numberLabel, s.title, s.shortDescription, s.fullDescription, s.imageUrl, JSON.stringify(s.deliverables), s.timeline, s.sortOrder]
          );
        }
      }

      const projCount = await pool.query('SELECT id FROM portfolio_projects LIMIT 1');
      if (projCount.rows.length === 0) {
        for (const p of DEFAULT_PROJECTS) {
          await pool.query(
            `INSERT INTO portfolio_projects (slug, title, client_name, category, short_description, full_description, challenge, solution, image_url, video_url, deliverables_json, year, sort_order)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) ON CONFLICT (slug) DO NOTHING`,
            [p.slug, p.title, p.clientName, p.category, p.shortDescription, p.fullDescription, p.challenge, p.solution, p.imageUrl, p.videoUrl, JSON.stringify(p.deliverables), p.year, p.sortOrder]
          );
        }
      }

      const priceCount = await pool.query('SELECT id FROM pricing_plans LIMIT 1');
      if (priceCount.rows.length === 0) {
        for (const p of DEFAULT_PRICING) {
          await pool.query(
            `INSERT INTO pricing_plans (category, plan_name, price_label, duration, description, features_json, is_highlighted, is_sample_price, sort_order)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
            [p.category, p.planName, p.priceLabel, p.duration, p.description, JSON.stringify(p.features), p.isHighlighted, p.isSamplePrice, p.sortOrder]
          );
        }
      }

      const testCount = await pool.query('SELECT id FROM testimonials LIMIT 1');
      if (testCount.rows.length === 0) {
        for (const t of DEFAULT_TESTIMONIALS) {
          await pool.query(
            `INSERT INTO testimonials (client_name, company, role, avatar_url, service, review, rating)
             VALUES ($1,$2,$3,$4,$5,$6,$7)`,
            [t.clientName, t.company, t.role, t.avatarUrl, t.service, t.review, t.rating]
          );
        }
      }

      const faqCount = await pool.query('SELECT id FROM faqs LIMIT 1');
      if (faqCount.rows.length === 0) {
        for (const f of DEFAULT_FAQS) {
          await pool.query(
            `INSERT INTO faqs (category, question, answer, sort_order) VALUES ($1,$2,$3,$4)`,
            [f.category, f.question, f.answer, f.sortOrder]
          );
        }
      }

      const assetCount = await pool.query('SELECT id FROM media_assets LIMIT 1');
      if (assetCount.rows.length === 0) {
        for (const a of DEFAULT_ASSETS) {
          await pool.query(
            `INSERT INTO media_assets (title, asset_type, category, file_url, description, is_public_asset)
             VALUES ($1,$2,$3,$4,$5,$6)`,
            [a.title, a.assetType, a.category, a.fileUrl, a.description, a.isPublicAsset]
          );
        }
      }

      globalThis._salarVercelSchemaReady = true;
    })().catch((err) => {
      globalThis._salarVercelSchemaPromise = null;
      throw err;
    });
  }
  await globalThis._salarVercelSchemaPromise;
}

async function getPool() {
  if (!hasDatabaseConfig()) return null;
  if (!globalThis._salarVercelPgPool) {
    const pgMod = await import('pg');
    const Pool = pgMod.Pool || pgMod.default?.Pool;
    const connectionString =
      process.env.POSTGRES_URL ||
      process.env.POSTGRES_PRISMA_URL ||
      process.env.DATABASE_URL;

    if (connectionString) {
      globalThis._salarVercelPgPool = new Pool({
        connectionString,
        ssl: connectionString.includes('localhost') ? undefined : { rejectUnauthorized: false },
        max: 3,
        connectionTimeoutMillis: 10000,
      });
    } else {
      const host = process.env.SQL_HOST;
      const isUnixSocket = Boolean(host && host.startsWith('/'));
      const useSsl =
        process.env.SQL_SSL === 'true' || (!isUnixSocket && process.env.SQL_SSL !== 'false');

      globalThis._salarVercelPgPool = new Pool({
        host,
        port: process.env.SQL_PORT ? Number(process.env.SQL_PORT) : undefined,
        user: process.env.SQL_USER,
        password: process.env.SQL_PASSWORD,
        database: process.env.SQL_DB_NAME,
        ssl: useSsl ? { rejectUnauthorized: false } : undefined,
        max: 3,
        connectionTimeoutMillis: 10000,
      });
    }

    globalThis._salarVercelPgPool.on('error', (err) => {
      console.error('SQL pool error:', err);
    });
  }
  await ensureSchemaAndSeed(globalThis._salarVercelPgPool);
  return globalThis._salarVercelPgPool;
}

// ===================================================
// DEFAULT STUDIO CATALOG (used when SQL_HOST is unset)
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
// HTTP & UTILITY HELPERS
// ===================================================
function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

function sendText(res, status, contentType, text) {
  res.statusCode = status;
  res.setHeader('Content-Type', contentType);
  res.end(text);
}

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
  if (/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return trimmed;
  }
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

async function readRawBody(req, maxBytes = 2 * 1024 * 1024) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > maxBytes) {
      throw Object.assign(new Error('Request payload too large'), { statusCode: 413 });
    }
    chunks.push(buf);
  }
  return Buffer.concat(chunks);
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body;
  }
  const raw = await readRawBody(req, 2 * 1024 * 1024);
  if (!raw.length) return {};
  try {
    return JSON.parse(raw.toString('utf8'));
  } catch {
    throw Object.assign(new Error('Invalid JSON payload'), { statusCode: 400 });
  }
}

function parseMultipart(buffer, contentType) {
  const match = String(contentType || '').match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);
  if (!match) {
    throw Object.assign(new Error('Missing multipart boundary'), { statusCode: 400 });
  }
  const boundary = Buffer.from(`--${match[1] || match[2]}`);
  const headerSep = Buffer.from('\r\n\r\n');
  const fields = {};
  let file = null;

  let pos = buffer.indexOf(boundary);
  while (pos !== -1) {
    pos += boundary.length;
    if (buffer[pos] === 0x2d && buffer[pos + 1] === 0x2d) break; // -- closing boundary
    if (buffer[pos] === 0x0d && buffer[pos + 1] === 0x0a) pos += 2;

    const nextPos = buffer.indexOf(boundary, pos);
    if (nextPos === -1) break;

    const part = buffer.subarray(pos, nextPos - 2); // strip trailing \r\n
    const sepIdx = part.indexOf(headerSep);
    if (sepIdx !== -1) {
      const headerStr = part.subarray(0, sepIdx).toString('utf8');
      const bodyBuf = part.subarray(sepIdx + 4);
      const dispMatch = headerStr.match(/content-disposition:\s*form-data;[^\r\n]*/i);
      if (dispMatch) {
        const nameMatch = dispMatch[0].match(/name="([^"]+)"/i);
        const filenameMatch = dispMatch[0].match(/filename="([^"]*)"/i);
        const ctMatch = headerStr.match(/content-type:\s*([^\r\n;]+)/i);
        if (nameMatch) {
          if (filenameMatch && filenameMatch[1]) {
            file = {
              fieldName: nameMatch[1],
              originalname: path.basename(filenameMatch[1]),
              mimetype: (ctMatch ? ctMatch[1] : 'application/octet-stream').trim().toLowerCase(),
              buffer: bodyBuf,
            };
          } else {
            fields[nameMatch[1]] = bodyBuf.toString('utf8');
          }
        }
      }
    }
    pos = nextPos;
  }

  return { fields, file };
}

function getPathname(req) {
  const rawUrl = req.url || '/';
  const parsed = new URL(rawUrl, 'https://localhost');
  let pathname = parsed.pathname;
  if (pathname === '/api/index') {
    const override =
      parsed.searchParams.get('__path') ||
      req.headers['x-invoke-path'] ||
      req.headers['x-forwarded-uri'];
    if (typeof override === 'string' && override.startsWith('/')) {
      pathname = override.split('?')[0];
    }
  }
  return pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

function getBaseUrl(req) {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, '');
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'salar-beta.vercel.app';
  return `${proto}://${host}`.replace(/\/$/, '');
}

// ===================================================
// AUTHENTICATION HELPERS
// ===================================================
async function authenticateRequest(req) {
  const authHeader = req.headers.authorization || req.headers.Authorization;
  if (!authHeader || typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return { errorStatus: 401, errorMessage: 'Unauthorized: Missing bearer token' };
  }
  const token = authHeader.slice('Bearer '.length).trim();
  let verified;
  try {
    verified = await verifyFirebaseIdToken(token);
  } catch (err) {
    console.error('Firebase token verification error:', err);
    return {
      errorStatus: 401,
      errorMessage: 'Unauthorized: Invalid or expired Gmail session. Please sign in again.',
    };
  }

  const role = verified.email_verified && isAuthorizedAdminEmail(verified.email) ? 'admin' : 'viewer';
  let user = { id: 0, uid: verified.uid, email: verified.email, role };

  const pool = await getPool().catch(() => null);
  if (pool) {
    try {
      const existing = await pool.query(
        'SELECT id, uid, email, role FROM users WHERE uid = $1 LIMIT 1',
        [verified.uid]
      );
      if (existing.rows.length > 0) {
        const row = existing.rows[0];
        if (row.role !== role || row.email !== verified.email) {
          const updated = await pool.query(
            'UPDATE users SET email = $1, role = $2 WHERE uid = $3 RETURNING id, uid, email, role',
            [verified.email, role, verified.uid]
          );
          user = updated.rows[0] || user;
        } else {
          user = row;
        }
      } else {
        const inserted = await pool.query(
          'INSERT INTO users (uid, email, role) VALUES ($1, $2, $3) ON CONFLICT (uid) DO UPDATE SET email = EXCLUDED.email, role = EXCLUDED.role RETURNING id, uid, email, role',
          [verified.uid, verified.email, role]
        );
        user = inserted.rows[0] || user;
      }
    } catch (err) {
      console.warn('User DB sync fallback:', err);
    }
  }

  return { user };
}

async function requireAdminUser(req, res) {
  const auth = await authenticateRequest(req);
  if (auth.errorStatus) {
    sendJson(res, auth.errorStatus, { error: auth.errorMessage });
    return null;
  }
  if (!auth.user || auth.user.role !== 'admin') {
    sendJson(res, 403, {
      error: 'Forbidden: Only authorized SALAR TECH MEDIA Gmail accounts can access the admin panel.',
    });
    return null;
  }
  return auth.user;
}

async function requirePool(res) {
  const pool = await getPool();
  if (!pool) {
    sendJson(res, 503, {
      error:
        'No PostgreSQL database connected on Vercel yet. Open Vercel → Your Project → Storage → Create Database (Neon Postgres, Free), connect it to this project, and redeploy. All tables are created automatically.',
    });
    return null;
  }
  return pool;
}

// ===================================================
// BOOTSTRAP DATA (PostgreSQL with Studio Fallback)
// ===================================================
function mapSettingsRow(s) {
  return {
    id: s.id,
    key: s.key,
    brandName: s.brand_name,
    logoImageUrl: s.logo_image_url,
    heroHeadline: s.hero_headline,
    heroSubheadline: s.hero_subheadline,
    heroCtaText: s.hero_cta_text,
    heroVideoUrl: s.hero_video_url,
    heroFallbackImage: s.hero_fallback_image,
    whatsappNumber: s.whatsapp_number,
    whatsappPrefill: s.whatsapp_prefill,
    contactEmail: s.contact_email,
    contactPhone: s.contact_phone,
    officeAddress: s.office_address,
    socialLinks: safeJsonParse(s.social_links_json, DEFAULT_SETTINGS.socialLinks),
    stats: safeJsonParse(s.stats_json, DEFAULT_SETTINGS.stats),
    seoTitle: s.seo_title,
    seoDescription: s.seo_description,
    seoCanonical: s.seo_canonical,
  };
}

function mapServiceRow(r) {
  return {
    id: r.id,
    slug: r.slug,
    numberLabel: r.number_label,
    title: r.title,
    shortDescription: r.short_description,
    fullDescription: r.full_description,
    imageUrl: r.image_url,
    deliverables: safeJsonParse(r.deliverables_json, []),
    timeline: r.timeline,
    sortOrder: r.sort_order,
  };
}

function mapProjectRow(r) {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    clientName: r.client_name,
    category: r.category,
    shortDescription: r.short_description,
    fullDescription: r.full_description,
    challenge: r.challenge,
    solution: r.solution,
    imageUrl: r.image_url,
    videoUrl: r.video_url,
    deliverables: safeJsonParse(r.deliverables_json, []),
    year: r.year,
    sortOrder: r.sort_order,
  };
}

function mapPricingRow(r) {
  return {
    id: r.id,
    category: r.category,
    planName: r.plan_name,
    priceLabel: r.price_label,
    duration: r.duration,
    description: r.description,
    features: safeJsonParse(r.features_json, []),
    isHighlighted: Boolean(r.is_highlighted),
    isSamplePrice: Boolean(r.is_sample_price),
    sortOrder: r.sort_order,
  };
}

function mapTestimonialRow(r) {
  return {
    id: r.id,
    clientName: r.client_name,
    company: r.company,
    role: r.role,
    avatarUrl: r.avatar_url,
    service: r.service,
    review: r.review,
    rating: r.rating,
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : null,
  };
}

function mapLogoRow(r) {
  return {
    id: r.id,
    name: r.name,
    logoUrl: r.logo_url,
    websiteUrl: r.website_url,
    sortOrder: r.sort_order,
  };
}

function mapFaqRow(r) {
  return {
    id: r.id,
    category: r.category,
    question: r.question,
    answer: r.answer,
    sortOrder: r.sort_order,
  };
}

function mapAssetRow(r) {
  return {
    id: r.id,
    title: r.title,
    assetType: r.asset_type,
    category: r.category,
    fileUrl: r.file_url,
    description: r.description,
    isPublicAsset: Boolean(r.is_public_asset),
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : null,
  };
}

function mapEnquiryRow(r) {
  return {
    id: r.id,
    fullName: r.full_name,
    email: r.email,
    phone: r.phone,
    companyName: r.company_name,
    websiteUrl: r.website_url,
    services: safeJsonParse(r.services_json, []),
    budget: r.budget,
    timeline: r.timeline,
    description: r.description,
    status: r.status,
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : null,
  };
}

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

  const pool = await getPool().catch(() => null);
  if (!pool) return fallback;

  try {
    const [sRes, svcRes, projRes, priceRes, testRes, logoRes, faqRes, assetRes] = await Promise.all([
      pool.query("SELECT * FROM site_settings WHERE key = 'main' LIMIT 1"),
      pool.query('SELECT * FROM services ORDER BY sort_order ASC, id ASC'),
      pool.query('SELECT * FROM portfolio_projects ORDER BY sort_order ASC, id DESC'),
      pool.query('SELECT * FROM pricing_plans ORDER BY sort_order ASC, id ASC'),
      pool.query('SELECT * FROM testimonials ORDER BY id DESC'),
      pool.query('SELECT * FROM client_logos ORDER BY sort_order ASC, id ASC'),
      pool.query('SELECT * FROM faqs ORDER BY sort_order ASC, id ASC'),
      pool.query('SELECT * FROM media_assets WHERE is_public_asset = true ORDER BY id DESC'),
    ]);

    return {
      settings: sRes.rows[0] ? mapSettingsRow(sRes.rows[0]) : DEFAULT_SETTINGS,
      services: svcRes.rows.length > 0 ? svcRes.rows.map(mapServiceRow) : DEFAULT_SERVICES,
      projects: projRes.rows.length > 0 ? projRes.rows.map(mapProjectRow) : DEFAULT_PROJECTS,
      pricing: priceRes.rows.length > 0 ? priceRes.rows.map(mapPricingRow) : DEFAULT_PRICING,
      testimonials: testRes.rows.length > 0 ? testRes.rows.map(mapTestimonialRow) : DEFAULT_TESTIMONIALS,
      clientLogos: logoRes.rows.map(mapLogoRow),
      faqs: faqRes.rows.length > 0 ? faqRes.rows.map(mapFaqRow) : DEFAULT_FAQS,
      assets: assetRes.rows.length > 0 ? assetRes.rows.map(mapAssetRow) : DEFAULT_ASSETS,
    };
  } catch (err) {
    console.warn('Bootstrap DB fallback:', err);
    return fallback;
  }
}

// ===================================================
// MAIN REQUEST ROUTER
// ===================================================
export default async function handler(req, res) {
  try {
    const method = (req.method || 'GET').toUpperCase();
    const pathname = getPathname(req);

    // Health check
    if (method === 'GET' && (pathname === '/api' || pathname === '/api/index' || pathname === '/api/health')) {
      return sendJson(res, 200, {
        ok: true,
        authMode: 'gmail',
        dbConfigured: hasDatabaseConfig(),
        runtime: 'vercel-zero-dep',
      });
    }

    // SEO routes
    if (method === 'GET' && pathname === '/robots.txt') {
      const baseUrl = getBaseUrl(req);
      return sendText(
        res,
        200,
        'text/plain; charset=utf-8',
        [
          'User-agent: *',
          'Allow: /',
          'Disallow: /admin',
          'Disallow: /api/',
          `Sitemap: ${baseUrl}/sitemap.xml`,
        ].join('\n')
      );
    }

    if (method === 'GET' && pathname === '/sitemap.xml') {
      const baseUrl = getBaseUrl(req);
      const data = await getBootstrapPayload();
      const staticPaths = [
        '/',
        '/about',
        '/services',
        '/work',
        '/pricing',
        '/assets',
        '/contact',
        '/privacy-policy',
        '/terms-and-conditions',
      ];
      const dynamicPaths = [
        ...data.services.map((s) => `/services/${s.slug}`),
        ...data.projects.map((p) => `/work/${p.slug}`),
      ];
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[
        ...staticPaths,
        ...dynamicPaths,
      ]
        .map((p) => `  <url><loc>${baseUrl}${p}</loc><changefreq>weekly</changefreq></url>`)
        .join('\n')}\n</urlset>`;
      return sendText(res, 200, 'application/xml; charset=utf-8', xml);
    }

    // Serve uploaded files with strict path confinement
    if (method === 'GET' && pathname.startsWith('/uploads/')) {
      const filename = path.basename(pathname.slice('/uploads/'.length));
      const resolved = path.resolve(UPLOADS_DIR, filename);
      if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
        return sendJson(res, 404, { error: 'File not found' });
      }
      const ext = path.extname(filename).toLowerCase();
      res.statusCode = 200;
      res.setHeader('Content-Type', EXT_TO_MIME[ext] || 'application/octet-stream');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      fs.createReadStream(resolved).pipe(res);
      return;
    }

    // Public bootstrap
    if (method === 'GET' && pathname === '/api/bootstrap') {
      const payload = await getBootstrapPayload();
      return sendJson(res, 200, payload);
    }

    // Public enquiry submission
    if (method === 'POST' && pathname === '/api/enquiries') {
      const body = await readJsonBody(req);
      const { fullName, email, phone, companyName, websiteUrl, services: selectedServices, budget, timeline, description } = body;

      if (!fullName || typeof fullName !== 'string' || fullName.trim().length < 2) {
        return sendJson(res, 400, { error: 'Please provide your full name.' });
      }
      if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return sendJson(res, 400, { error: 'Please provide a valid email address.' });
      }
      if (!phone || typeof phone !== 'string' || phone.replace(/[^0-9]/g, '').length < 7) {
        return sendJson(res, 400, { error: 'Please provide a valid phone number.' });
      }
      if (!description || typeof description !== 'string' || description.trim().length < 10) {
        return sendJson(res, 400, { error: 'Please provide a brief project description.' });
      }
      const serviceList = Array.isArray(selectedServices)
        ? selectedServices.filter((s) => typeof s === 'string' && s.trim().length > 0)
        : [];
      if (serviceList.length === 0) {
        return sendJson(res, 400, { error: 'Please select at least one service.' });
      }

      const pool = await requirePool(res);
      if (!pool) return;

      const inserted = await pool.query(
        `INSERT INTO enquiries (full_name, email, phone, company_name, website_url, services_json, budget, timeline, description, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'new') RETURNING *`,
        [
          fullName.trim(),
          email.trim(),
          phone.trim(),
          typeof companyName === 'string' ? companyName.trim() : '',
          sanitizeUrl(typeof websiteUrl === 'string' ? websiteUrl : ''),
          JSON.stringify(serviceList),
          typeof budget === 'string' && budget.trim() ? budget.trim() : 'Not specified',
          typeof timeline === 'string' && timeline.trim() ? timeline.trim() : 'Flexible',
          description.trim(),
        ]
      );
      return sendJson(res, 201, { enquiry: mapEnquiryRow(inserted.rows[0]) });
    }

    // Gmail auth verification endpoint
    if (method === 'GET' && pathname === '/api/auth/me') {
      const auth = await authenticateRequest(req);
      if (auth.errorStatus) {
        return sendJson(res, auth.errorStatus, { error: auth.errorMessage });
      }
      return sendJson(res, 200, { user: auth.user });
    }

    // ===================================================
    // PROTECTED ADMIN CMS ROUTES
    // ===================================================
    if (pathname.startsWith('/api/admin/')) {
      const admin = await requireAdminUser(req, res);
      if (!admin) return;

      // Settings
      if (method === 'PUT' && pathname === '/api/admin/settings') {
        const pool = await requirePool(res);
        if (!pool) return;
        const p = await readJsonBody(req);
        const curRes = await pool.query("SELECT * FROM site_settings WHERE key = 'main' LIMIT 1");
        const c = curRes.rows[0];

        const vals = [
          p.brandName?.trim() || c?.brand_name || DEFAULT_SETTINGS.brandName,
          p.logoImageUrl !== undefined ? sanitizeUrl(p.logoImageUrl) : c?.logo_image_url || '',
          p.heroHeadline?.trim() || c?.hero_headline || DEFAULT_SETTINGS.heroHeadline,
          p.heroSubheadline?.trim() || c?.hero_subheadline || DEFAULT_SETTINGS.heroSubheadline,
          p.heroCtaText?.trim() || c?.hero_cta_text || DEFAULT_SETTINGS.heroCtaText,
          p.heroVideoUrl !== undefined ? sanitizeUrl(p.heroVideoUrl) : c?.hero_video_url || DEFAULT_SETTINGS.heroVideoUrl,
          p.heroFallbackImage !== undefined
            ? sanitizeUrl(p.heroFallbackImage) || DEFAULT_SETTINGS.heroFallbackImage
            : c?.hero_fallback_image || DEFAULT_SETTINGS.heroFallbackImage,
          p.whatsappNumber !== undefined
            ? String(p.whatsappNumber).replace(/[^0-9+]/g, '').slice(0, 20)
            : c?.whatsapp_number || '',
          p.whatsappPrefill !== undefined
            ? String(p.whatsappPrefill).trim()
            : c?.whatsapp_prefill || DEFAULT_SETTINGS.whatsappPrefill,
          p.contactEmail?.trim() || c?.contact_email || DEFAULT_SETTINGS.contactEmail,
          p.contactPhone !== undefined ? String(p.contactPhone).trim() : c?.contact_phone || '',
          p.officeAddress?.trim() || c?.office_address || DEFAULT_SETTINGS.officeAddress,
          p.socialLinks !== undefined
            ? JSON.stringify(p.socialLinks)
            : c?.social_links_json || JSON.stringify(DEFAULT_SETTINGS.socialLinks),
          p.stats !== undefined
            ? JSON.stringify(p.stats)
            : c?.stats_json || JSON.stringify(DEFAULT_SETTINGS.stats),
          p.seoTitle?.trim() || c?.seo_title || DEFAULT_SETTINGS.seoTitle,
          p.seoDescription?.trim() || c?.seo_description || DEFAULT_SETTINGS.seoDescription,
          p.seoCanonical !== undefined ? sanitizeUrl(p.seoCanonical) : c?.seo_canonical || '',
        ];

        const saved = c
          ? await pool.query(
              `UPDATE site_settings SET
                brand_name=$1, logo_image_url=$2, hero_headline=$3, hero_subheadline=$4,
                hero_cta_text=$5, hero_video_url=$6, hero_fallback_image=$7, whatsapp_number=$8,
                whatsapp_prefill=$9, contact_email=$10, contact_phone=$11, office_address=$12,
                social_links_json=$13, stats_json=$14, seo_title=$15, seo_description=$16,
                seo_canonical=$17, updated_at=NOW()
               WHERE key='main' RETURNING *`,
              vals
            )
          : await pool.query(
              `INSERT INTO site_settings (
                key, brand_name, logo_image_url, hero_headline, hero_subheadline,
                hero_cta_text, hero_video_url, hero_fallback_image, whatsapp_number,
                whatsapp_prefill, contact_email, contact_phone, office_address,
                social_links_json, stats_json, seo_title, seo_description, seo_canonical
              ) VALUES ('main',$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17) RETURNING *`,
              vals
            );
        return sendJson(res, 200, { settings: mapSettingsRow(saved.rows[0]) });
      }

      // Enquiries list
      if (method === 'GET' && pathname === '/api/admin/enquiries') {
        const pool = await getPool().catch(() => null);
        if (!pool) return sendJson(res, 200, { enquiries: [] });
        const rows = await pool.query('SELECT * FROM enquiries ORDER BY created_at DESC');
        return sendJson(res, 200, { enquiries: rows.rows.map(mapEnquiryRow) });
      }

      // Assets list
      if (method === 'GET' && pathname === '/api/admin/assets') {
        const pool = await getPool().catch(() => null);
        if (!pool) return sendJson(res, 200, { assets: DEFAULT_ASSETS });
        const rows = await pool.query('SELECT * FROM media_assets ORDER BY id DESC');
        return sendJson(res, 200, { assets: rows.rows.map(mapAssetRow) });
      }

      // Media Upload (multipart/form-data)
      if (method === 'POST' && pathname === '/api/admin/upload') {
        const raw = await readRawBody(req, 25 * 1024 * 1024);
        const { fields, file } = parseMultipart(raw, req.headers['content-type']);
        if (!file || !file.buffer || file.buffer.length === 0) {
          return sendJson(res, 400, { error: 'No file uploaded' });
        }
        const ext = ALLOWED_MIME_EXT[file.mimetype];
        if (!ext) {
          return sendJson(res, 400, {
            error: 'Only JPG, PNG, WebP, GIF, MP4, and WebM files are allowed.',
          });
        }

        const isImage = file.mimetype.startsWith('image/');
        const assetType = isImage ? 'image' : 'video';
        let fileUrl;

        // On Vercel serverless, store images <= 3MB as durable base64 data URLs in PostgreSQL
        // so uploaded logos, portraits, and portfolio thumbnails survive cold starts.
        if (process.env.VERCEL && isImage && file.buffer.length <= 3 * 1024 * 1024) {
          fileUrl = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
        } else {
          if (!fs.existsSync(UPLOADS_DIR)) {
            fs.mkdirSync(UPLOADS_DIR, { recursive: true });
          }
          const filename = `${crypto.randomUUID()}${ext}`;
          const destPath = path.resolve(UPLOADS_DIR, filename);
          if (!destPath.startsWith(UPLOADS_DIR + path.sep)) {
            return sendJson(res, 400, { error: 'Invalid upload destination' });
          }
          fs.writeFileSync(destPath, file.buffer);
          fileUrl = `/uploads/${filename}`;
        }

        const title = fields.title?.trim() || file.originalname;
        const category = fields.category?.trim() || 'Uploads';
        const description = fields.description?.trim() || '';
        const isPublicAsset = fields.isPublicAsset === 'true';

        const pool = await getPool().catch(() => null);
        if (!pool) {
          return sendJson(res, 201, {
            fileUrl,
            asset: {
              id: Date.now(),
              title,
              assetType,
              category,
              fileUrl,
              description,
              isPublicAsset,
              createdAt: new Date().toISOString(),
            },
          });
        }
        const inserted = await pool.query(
          `INSERT INTO media_assets (title, asset_type, category, file_url, description, is_public_asset)
           VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
          [title, assetType, category, fileUrl, description, isPublicAsset]
        );
        return sendJson(res, 201, { fileUrl, asset: mapAssetRow(inserted.rows[0]) });
      }

      // Enquiries update/delete
      const enqMatch = pathname.match(/^\/api\/admin\/enquiries\/(\d+)$/);
      if (enqMatch) {
        const pool = await requirePool(res);
        if (!pool) return;
        const id = Number(enqMatch[1]);
        if (method === 'PATCH') {
          const b = await readJsonBody(req);
          const status = String(b.status || '');
          if (!['new', 'in_review', 'contacted', 'archived'].includes(status)) {
            return sendJson(res, 400, { error: 'Invalid status' });
          }
          const r = await pool.query('UPDATE enquiries SET status=$1 WHERE id=$2 RETURNING *', [status, id]);
          if (!r.rows[0]) return sendJson(res, 404, { error: 'Enquiry not found' });
          return sendJson(res, 200, { enquiry: mapEnquiryRow(r.rows[0]) });
        }
        if (method === 'DELETE') {
          await pool.query('DELETE FROM enquiries WHERE id=$1', [id]);
          return sendJson(res, 200, { ok: true });
        }
      }

      // Services CRUD
      if (method === 'POST' && pathname === '/api/admin/services') {
        const pool = await requirePool(res);
        if (!pool) return;
        const b = await readJsonBody(req);
        const r = await pool.query(
          `INSERT INTO services (slug, number_label, title, short_description, full_description, image_url, deliverables_json, timeline, sort_order)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
          [
            slugify(b.slug || b.title, 'service'),
            String(b.numberLabel || '01').trim(),
            String(b.title || '').trim(),
            String(b.shortDescription || '').trim(),
            String(b.fullDescription || '').trim(),
            sanitizeUrl(b.imageUrl || ''),
            JSON.stringify(Array.isArray(b.deliverables) ? b.deliverables : []),
            String(b.timeline || '').trim(),
            Number.isFinite(b.sortOrder) ? b.sortOrder : 0,
          ]
        );
        return sendJson(res, 201, { service: mapServiceRow(r.rows[0]) });
      }
      const svcMatch = pathname.match(/^\/api\/admin\/services\/(\d+)$/);
      if (svcMatch) {
        const pool = await requirePool(res);
        if (!pool) return;
        const id = Number(svcMatch[1]);
        if (method === 'PUT') {
          const b = await readJsonBody(req);
          const r = await pool.query(
            `UPDATE services SET slug=$1, number_label=$2, title=$3, short_description=$4, full_description=$5, image_url=$6, deliverables_json=$7, timeline=$8, sort_order=$9
             WHERE id=$10 RETURNING *`,
            [
              slugify(b.slug || b.title, 'service'),
              String(b.numberLabel || '01').trim(),
              String(b.title || '').trim(),
              String(b.shortDescription || '').trim(),
              String(b.fullDescription || '').trim(),
              sanitizeUrl(b.imageUrl || ''),
              JSON.stringify(Array.isArray(b.deliverables) ? b.deliverables : []),
              String(b.timeline || '').trim(),
              Number.isFinite(b.sortOrder) ? b.sortOrder : 0,
              id,
            ]
          );
          return sendJson(res, 200, { service: r.rows[0] ? mapServiceRow(r.rows[0]) : null });
        }
        if (method === 'DELETE') {
          await pool.query('DELETE FROM services WHERE id=$1', [id]);
          return sendJson(res, 200, { ok: true });
        }
      }

      // Projects CRUD
      if (method === 'POST' && pathname === '/api/admin/projects') {
        const pool = await requirePool(res);
        if (!pool) return;
        const b = await readJsonBody(req);
        const r = await pool.query(
          `INSERT INTO portfolio_projects (slug, title, client_name, category, short_description, full_description, challenge, solution, image_url, video_url, deliverables_json, year, sort_order)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING *`,
          [
            slugify(b.slug || b.title, 'project'),
            String(b.title || '').trim(),
            String(b.clientName || '').trim(),
            String(b.category || 'Website Design').trim(),
            String(b.shortDescription || '').trim(),
            String(b.fullDescription || '').trim(),
            String(b.challenge || '').trim(),
            String(b.solution || '').trim(),
            sanitizeUrl(b.imageUrl || ''),
            sanitizeUrl(b.videoUrl || ''),
            JSON.stringify(Array.isArray(b.deliverables) ? b.deliverables : []),
            String(b.year || new Date().getFullYear()).trim(),
            Number.isFinite(b.sortOrder) ? b.sortOrder : 0,
          ]
        );
        return sendJson(res, 201, { project: mapProjectRow(r.rows[0]) });
      }
      const projMatch = pathname.match(/^\/api\/admin\/projects\/(\d+)$/);
      if (projMatch) {
        const pool = await requirePool(res);
        if (!pool) return;
        const id = Number(projMatch[1]);
        if (method === 'PUT') {
          const b = await readJsonBody(req);
          const r = await pool.query(
            `UPDATE portfolio_projects SET slug=$1, title=$2, client_name=$3, category=$4, short_description=$5, full_description=$6, challenge=$7, solution=$8, image_url=$9, video_url=$10, deliverables_json=$11, year=$12, sort_order=$13
             WHERE id=$14 RETURNING *`,
            [
              slugify(b.slug || b.title, 'project'),
              String(b.title || '').trim(),
              String(b.clientName || '').trim(),
              String(b.category || 'Website Design').trim(),
              String(b.shortDescription || '').trim(),
              String(b.fullDescription || '').trim(),
              String(b.challenge || '').trim(),
              String(b.solution || '').trim(),
              sanitizeUrl(b.imageUrl || ''),
              sanitizeUrl(b.videoUrl || ''),
              JSON.stringify(Array.isArray(b.deliverables) ? b.deliverables : []),
              String(b.year || new Date().getFullYear()).trim(),
              Number.isFinite(b.sortOrder) ? b.sortOrder : 0,
              id,
            ]
          );
          return sendJson(res, 200, { project: r.rows[0] ? mapProjectRow(r.rows[0]) : null });
        }
        if (method === 'DELETE') {
          await pool.query('DELETE FROM portfolio_projects WHERE id=$1', [id]);
          return sendJson(res, 200, { ok: true });
        }
      }

      // Pricing CRUD
      if (method === 'POST' && pathname === '/api/admin/pricing') {
        const pool = await requirePool(res);
        if (!pool) return;
        const b = await readJsonBody(req);
        const r = await pool.query(
          `INSERT INTO pricing_plans (category, plan_name, price_label, duration, description, features_json, is_highlighted, is_sample_price, sort_order)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
          [
            String(b.category || 'Website Development').trim(),
            String(b.planName || '').trim(),
            String(b.priceLabel || '').trim(),
            String(b.duration || '').trim(),
            String(b.description || '').trim(),
            JSON.stringify(Array.isArray(b.features) ? b.features : []),
            Boolean(b.isHighlighted),
            Boolean(b.isSamplePrice),
            Number.isFinite(b.sortOrder) ? b.sortOrder : 0,
          ]
        );
        return sendJson(res, 201, { plan: mapPricingRow(r.rows[0]) });
      }
      const priceMatch = pathname.match(/^\/api\/admin\/pricing\/(\d+)$/);
      if (priceMatch) {
        const pool = await requirePool(res);
        if (!pool) return;
        const id = Number(priceMatch[1]);
        if (method === 'PUT') {
          const b = await readJsonBody(req);
          const r = await pool.query(
            `UPDATE pricing_plans SET category=$1, plan_name=$2, price_label=$3, duration=$4, description=$5, features_json=$6, is_highlighted=$7, is_sample_price=$8, sort_order=$9
             WHERE id=$10 RETURNING *`,
            [
              String(b.category || 'Website Development').trim(),
              String(b.planName || '').trim(),
              String(b.priceLabel || '').trim(),
              String(b.duration || '').trim(),
              String(b.description || '').trim(),
              JSON.stringify(Array.isArray(b.features) ? b.features : []),
              Boolean(b.isHighlighted),
              Boolean(b.isSamplePrice),
              Number.isFinite(b.sortOrder) ? b.sortOrder : 0,
              id,
            ]
          );
          return sendJson(res, 200, { plan: r.rows[0] ? mapPricingRow(r.rows[0]) : null });
        }
        if (method === 'DELETE') {
          await pool.query('DELETE FROM pricing_plans WHERE id=$1', [id]);
          return sendJson(res, 200, { ok: true });
        }
      }

      // Testimonials CRUD
      if (method === 'POST' && pathname === '/api/admin/testimonials') {
        const pool = await requirePool(res);
        if (!pool) return;
        const b = await readJsonBody(req);
        const r = await pool.query(
          `INSERT INTO testimonials (client_name, company, role, avatar_url, service, review, rating)
           VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
          [
            String(b.clientName || '').trim(),
            String(b.company || '').trim(),
            String(b.role || '').trim(),
            sanitizeUrl(b.avatarUrl || ''),
            String(b.service || '').trim(),
            String(b.review || '').trim(),
            Math.min(5, Math.max(1, Number(b.rating) || 5)),
          ]
        );
        return sendJson(res, 201, { testimonial: mapTestimonialRow(r.rows[0]) });
      }
      const testMatch = pathname.match(/^\/api\/admin\/testimonials\/(\d+)$/);
      if (testMatch) {
        const pool = await requirePool(res);
        if (!pool) return;
        const id = Number(testMatch[1]);
        if (method === 'PUT') {
          const b = await readJsonBody(req);
          const r = await pool.query(
            `UPDATE testimonials SET client_name=$1, company=$2, role=$3, avatar_url=$4, service=$5, review=$6, rating=$7
             WHERE id=$8 RETURNING *`,
            [
              String(b.clientName || '').trim(),
              String(b.company || '').trim(),
              String(b.role || '').trim(),
              sanitizeUrl(b.avatarUrl || ''),
              String(b.service || '').trim(),
              String(b.review || '').trim(),
              Math.min(5, Math.max(1, Number(b.rating) || 5)),
              id,
            ]
          );
          return sendJson(res, 200, { testimonial: r.rows[0] ? mapTestimonialRow(r.rows[0]) : null });
        }
        if (method === 'DELETE') {
          await pool.query('DELETE FROM testimonials WHERE id=$1', [id]);
          return sendJson(res, 200, { ok: true });
        }
      }

      // Client Logos CRUD
      if (method === 'POST' && pathname === '/api/admin/logos') {
        const pool = await requirePool(res);
        if (!pool) return;
        const b = await readJsonBody(req);
        const r = await pool.query(
          `INSERT INTO client_logos (name, logo_url, website_url, sort_order)
           VALUES ($1,$2,$3,$4) RETURNING *`,
          [
            String(b.name || '').trim(),
            sanitizeUrl(b.logoUrl || ''),
            sanitizeUrl(b.websiteUrl || ''),
            Number.isFinite(b.sortOrder) ? b.sortOrder : 0,
          ]
        );
        return sendJson(res, 201, { logo: mapLogoRow(r.rows[0]) });
      }
      const logoMatch = pathname.match(/^\/api\/admin\/logos\/(\d+)$/);
      if (logoMatch) {
        const pool = await requirePool(res);
        if (!pool) return;
        const id = Number(logoMatch[1]);
        if (method === 'PUT') {
          const b = await readJsonBody(req);
          const r = await pool.query(
            `UPDATE client_logos SET name=$1, logo_url=$2, website_url=$3, sort_order=$4
             WHERE id=$5 RETURNING *`,
            [
              String(b.name || '').trim(),
              sanitizeUrl(b.logoUrl || ''),
              sanitizeUrl(b.websiteUrl || ''),
              Number.isFinite(b.sortOrder) ? b.sortOrder : 0,
              id,
            ]
          );
          return sendJson(res, 200, { logo: r.rows[0] ? mapLogoRow(r.rows[0]) : null });
        }
        if (method === 'DELETE') {
          await pool.query('DELETE FROM client_logos WHERE id=$1', [id]);
          return sendJson(res, 200, { ok: true });
        }
      }

      // FAQs CRUD
      if (method === 'POST' && pathname === '/api/admin/faqs') {
        const pool = await requirePool(res);
        if (!pool) return;
        const b = await readJsonBody(req);
        const r = await pool.query(
          `INSERT INTO faqs (category, question, answer, sort_order)
           VALUES ($1,$2,$3,$4) RETURNING *`,
          [
            String(b.category || 'General').trim(),
            String(b.question || '').trim(),
            String(b.answer || '').trim(),
            Number.isFinite(b.sortOrder) ? b.sortOrder : 0,
          ]
        );
        return sendJson(res, 201, { faq: mapFaqRow(r.rows[0]) });
      }
      const faqMatch = pathname.match(/^\/api\/admin\/faqs\/(\d+)$/);
      if (faqMatch) {
        const pool = await requirePool(res);
        if (!pool) return;
        const id = Number(faqMatch[1]);
        if (method === 'PUT') {
          const b = await readJsonBody(req);
          const r = await pool.query(
            `UPDATE faqs SET category=$1, question=$2, answer=$3, sort_order=$4
             WHERE id=$5 RETURNING *`,
            [
              String(b.category || 'General').trim(),
              String(b.question || '').trim(),
              String(b.answer || '').trim(),
              Number.isFinite(b.sortOrder) ? b.sortOrder : 0,
              id,
            ]
          );
          return sendJson(res, 200, { faq: r.rows[0] ? mapFaqRow(r.rows[0]) : null });
        }
        if (method === 'DELETE') {
          await pool.query('DELETE FROM faqs WHERE id=$1', [id]);
          return sendJson(res, 200, { ok: true });
        }
      }

      // Assets Delete
      const assetMatch = pathname.match(/^\/api\/admin\/assets\/(\d+)$/);
      if (assetMatch && method === 'DELETE') {
        const pool = await requirePool(res);
        if (!pool) return;
        await pool.query('DELETE FROM media_assets WHERE id=$1', [Number(assetMatch[1])]);
        return sendJson(res, 200, { ok: true });
      }
    }

    return sendJson(res, 404, { error: 'API route not found' });
  } catch (err) {
    console.error('Unhandled Vercel API error:', err);
    if (!res.headersSent) {
      const status = typeof err?.statusCode === 'number' ? err.statusCode : 500;
      const message = status < 500 && err instanceof Error ? err.message : 'Internal server error';
      sendJson(res, status, { error: message });
    }
  }
}
