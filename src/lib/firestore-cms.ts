import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  DEFAULT_FAQS,
  DEFAULT_MEDIA_ASSETS,
  DEFAULT_PRICING_PLANS,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TESTIMONIALS,
} from '../db/seedData';
import type {
  BootstrapPayload,
  ClientLogoDTO,
  EnquiryDTO,
  FaqDTO,
  MediaAssetDTO,
  PortfolioProjectDTO,
  PricingPlanDTO,
  ServiceDTO,
  SiteSettingsDTO,
  TestimonialDTO,
} from '../types/cms';

export const AUTHORIZED_ADMIN_EMAILS = [
  'salartechmedia@gmail.com',
  'advaitpadhye19@gmail.com',
];

export function isAuthorizedAdminGmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return AUTHORIZED_ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

export const FALLBACK_BOOTSTRAP: BootstrapPayload = {
  settings: {
    id: 'main',
    key: 'main',
    brandName: DEFAULT_SITE_SETTINGS.brandName,
    logoImageUrl: DEFAULT_SITE_SETTINGS.logoImageUrl,
    heroHeadline: DEFAULT_SITE_SETTINGS.heroHeadline,
    heroSubheadline: DEFAULT_SITE_SETTINGS.heroSubheadline,
    heroCtaText: DEFAULT_SITE_SETTINGS.heroCtaText,
    heroVideoUrl: DEFAULT_SITE_SETTINGS.heroVideoUrl,
    heroFallbackImage: DEFAULT_SITE_SETTINGS.heroFallbackImage,
    whatsappNumber: DEFAULT_SITE_SETTINGS.whatsappNumber,
    whatsappPrefill: DEFAULT_SITE_SETTINGS.whatsappPrefill,
    contactEmail: DEFAULT_SITE_SETTINGS.contactEmail,
    contactPhone: DEFAULT_SITE_SETTINGS.contactPhone,
    officeAddress: DEFAULT_SITE_SETTINGS.officeAddress,
    socialLinks: JSON.parse(DEFAULT_SITE_SETTINGS.socialLinksJson),
    stats: JSON.parse(DEFAULT_SITE_SETTINGS.statsJson),
    seoTitle: DEFAULT_SITE_SETTINGS.seoTitle,
    seoDescription: DEFAULT_SITE_SETTINGS.seoDescription,
    seoCanonical: DEFAULT_SITE_SETTINGS.seoCanonical,
  },
  services: DEFAULT_SERVICES.map((s, idx) => ({
    id: `svc-${idx + 1}`,
    slug: s.slug,
    numberLabel: s.numberLabel,
    title: s.title,
    shortDescription: s.shortDescription,
    fullDescription: s.fullDescription,
    imageUrl: s.imageUrl,
    deliverables: JSON.parse(s.deliverablesJson),
    timeline: s.timeline,
    sortOrder: s.sortOrder,
  })),
  projects: DEFAULT_PROJECTS.map((p, idx) => ({
    id: `proj-${idx + 1}`,
    slug: p.slug,
    title: p.title,
    clientName: p.clientName,
    category: p.category,
    shortDescription: p.shortDescription,
    fullDescription: p.fullDescription,
    challenge: p.challenge,
    solution: p.solution,
    imageUrl: p.imageUrl,
    videoUrl: p.videoUrl,
    deliverables: JSON.parse(p.deliverablesJson),
    year: p.year,
    sortOrder: p.sortOrder,
  })),
  pricing: DEFAULT_PRICING_PLANS.map((pl, idx) => ({
    id: `plan-${idx + 1}`,
    category: pl.category,
    planName: pl.planName,
    priceLabel: pl.priceLabel,
    duration: pl.duration,
    description: pl.description,
    features: JSON.parse(pl.featuresJson),
    isHighlighted: pl.isHighlighted,
    isSamplePrice: pl.isSamplePrice,
    sortOrder: pl.sortOrder,
  })),
  testimonials: DEFAULT_TESTIMONIALS.map((t, idx) => ({
    id: `test-${idx + 1}`,
    clientName: t.clientName,
    company: t.company,
    role: t.role,
    avatarUrl: t.avatarUrl,
    service: t.service,
    review: t.review,
    rating: t.rating,
    createdAt: null,
  })),
  clientLogos: [],
  faqs: DEFAULT_FAQS.map((f, idx) => ({ id: `faq-${idx + 1}`, ...f })),
  assets: DEFAULT_MEDIA_ASSETS.map((a, idx) => ({ id: `asset-${idx + 1}`, ...a })),
};

// ===================================================
// SANITIZATION & BLUEPRINT CONSTRAINTS
// ===================================================
function clampString(val: unknown, maxLen: number, fallback = ''): string {
  const s = typeof val === 'string' ? val.trim() : fallback;
  return s.slice(0, maxLen);
}

function sanitizeSafeUrl(val: unknown, maxLen = 750000): string {
  const trimmed = typeof val === 'string' ? val.trim() : '';
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed.slice(0, maxLen);
  if (/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return trimmed.length <= maxLen ? trimmed : '';
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString().slice(0, maxLen);
    }
    return '';
  } catch {
    return '';
  }
}

function slugify(val: unknown, fallbackPrefix: string): string {
  const clean = String(val || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
  return clean || `${fallbackPrefix}-${Date.now()}`;
}

function makeDocId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function clampStringList(val: unknown, maxItems: number): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .slice(0, maxItems)
    .map((item) => item.trim().slice(0, 300));
}

function toIsoDate(val: unknown): string | null {
  if (!val) return null;
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val !== null && 'toDate' in val && typeof (val as Timestamp).toDate === 'function') {
    return (val as Timestamp).toDate().toISOString();
  }
  return null;
}

// Compress uploaded image cleanly to fit comfortably below Firestore's 1MB doc limit
async function compressImageToDataUrl(file: File): Promise<string> {
  const ALLOWED_IMAGES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!ALLOWED_IMAGES.includes(file.type)) {
    throw new Error('Please upload a JPG, PNG, WebP, or GIF image (or paste a direct video URL).');
  }

  // Small files (< 450KB) can be encoded directly without loss
  if (file.size <= 450 * 1024) {
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Could not read image file.'));
      reader.readAsDataURL(file);
    });
  }

  // Resize & compress larger images onto canvas
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Invalid image file.'));
    el.src = dataUrl;
  });

  const maxDim = 1400;
  let { width, height } = img;
  if (width > maxDim || height > maxDim) {
    const ratio = Math.min(maxDim / width, maxDim / height);
    width = Math.max(1, Math.round(width * ratio));
    height = Math.max(1, Math.round(height * ratio));
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas compression unavailable in this browser.');
  ctx.drawImage(img, 0, 0, width, height);

  let compressed = canvas.toDataURL('image/webp', 0.82);
  if (!compressed.startsWith('data:image/webp') || compressed.length > 720000) {
    compressed = canvas.toDataURL('image/jpeg', 0.78);
  }
  if (compressed.length > 740000) {
    compressed = canvas.toDataURL('image/jpeg', 0.6);
  }
  if (compressed.length > 740000) {
    throw new Error('Image is too large even after compression. Please use a smaller image.');
  }
  return compressed;
}

// ===================================================
// PUBLIC FIRESTORE READS & BOOTSTRAP
// ===================================================
export async function fetchFirestoreBootstrap(): Promise<BootstrapPayload> {
  const safeRead = async <T,>(
    op: OperationType,
    path: string,
    fn: () => Promise<T>
  ): Promise<T> => {
    try {
      return await fn();
    } catch (error) {
      handleFirestoreError(error, op, path);
    }
  };

  const [
    settingsSnap,
    servicesSnap,
    projectsSnap,
    pricingSnap,
    testimonialsSnap,
    logosSnap,
    faqsSnap,
    assetsSnap,
  ] = await Promise.all([
    safeRead(OperationType.GET, 'site_settings/main', () => getDoc(doc(db, 'site_settings', 'main'))),
    safeRead(OperationType.LIST, 'services', () => getDocs(collection(db, 'services'))),
    safeRead(OperationType.LIST, 'portfolio_projects', () => getDocs(collection(db, 'portfolio_projects'))),
    safeRead(OperationType.LIST, 'pricing_plans', () => getDocs(collection(db, 'pricing_plans'))),
    safeRead(OperationType.LIST, 'testimonials', () => getDocs(collection(db, 'testimonials'))),
    safeRead(OperationType.LIST, 'client_logos', () => getDocs(collection(db, 'client_logos'))),
    safeRead(OperationType.LIST, 'faqs', () => getDocs(collection(db, 'faqs'))),
    safeRead(OperationType.LIST, 'media_assets', () =>
      getDocs(query(collection(db, 'media_assets'), where('isPublicAsset', '==', true)))
    ),
  ]);

    const settings: SiteSettingsDTO = settingsSnap.exists()
      ? {
          id: settingsSnap.id,
          key: String(settingsSnap.data().key || 'main'),
          brandName: String(settingsSnap.data().brandName || FALLBACK_BOOTSTRAP.settings.brandName),
          logoImageUrl: String(settingsSnap.data().logoImageUrl || ''),
          heroHeadline: String(settingsSnap.data().heroHeadline || FALLBACK_BOOTSTRAP.settings.heroHeadline),
          heroSubheadline: String(settingsSnap.data().heroSubheadline || FALLBACK_BOOTSTRAP.settings.heroSubheadline),
          heroCtaText: String(settingsSnap.data().heroCtaText || FALLBACK_BOOTSTRAP.settings.heroCtaText),
          heroVideoUrl: String(settingsSnap.data().heroVideoUrl || ''),
          heroFallbackImage: String(
            settingsSnap.data().heroFallbackImage || FALLBACK_BOOTSTRAP.settings.heroFallbackImage
          ),
          whatsappNumber: String(settingsSnap.data().whatsappNumber || ''),
          whatsappPrefill: String(
            settingsSnap.data().whatsappPrefill || FALLBACK_BOOTSTRAP.settings.whatsappPrefill
          ),
          contactEmail: String(settingsSnap.data().contactEmail || FALLBACK_BOOTSTRAP.settings.contactEmail),
          contactPhone: String(settingsSnap.data().contactPhone || ''),
          officeAddress: String(settingsSnap.data().officeAddress || FALLBACK_BOOTSTRAP.settings.officeAddress),
          socialLinks: Array.isArray(settingsSnap.data().socialLinks)
            ? settingsSnap.data().socialLinks
            : FALLBACK_BOOTSTRAP.settings.socialLinks,
          stats: Array.isArray(settingsSnap.data().stats)
            ? settingsSnap.data().stats
            : FALLBACK_BOOTSTRAP.settings.stats,
          seoTitle: String(settingsSnap.data().seoTitle || FALLBACK_BOOTSTRAP.settings.seoTitle),
          seoDescription: String(
            settingsSnap.data().seoDescription || FALLBACK_BOOTSTRAP.settings.seoDescription
          ),
          seoCanonical: String(settingsSnap.data().seoCanonical || ''),
        }
      : FALLBACK_BOOTSTRAP.settings;

    const services: ServiceDTO[] =
      servicesSnap.size > 0
        ? servicesSnap.docs
            .map((d) => {
              const x = d.data();
              return {
                id: d.id,
                slug: String(x.slug || d.id),
                numberLabel: String(x.numberLabel || '01'),
                title: String(x.title || ''),
                shortDescription: String(x.shortDescription || ''),
                fullDescription: String(x.fullDescription || ''),
                imageUrl: String(x.imageUrl || ''),
                deliverables: Array.isArray(x.deliverables) ? x.deliverables : [],
                timeline: String(x.timeline || ''),
                sortOrder: Number(x.sortOrder) || 0,
              };
            })
            .sort((a, b) => a.sortOrder - b.sortOrder)
        : FALLBACK_BOOTSTRAP.services;

    const projects: PortfolioProjectDTO[] =
      projectsSnap.size > 0
        ? projectsSnap.docs
            .map((d) => {
              const x = d.data();
              return {
                id: d.id,
                slug: String(x.slug || d.id),
                title: String(x.title || ''),
                clientName: String(x.clientName || ''),
                category: String(x.category || 'Website Design'),
                shortDescription: String(x.shortDescription || ''),
                fullDescription: String(x.fullDescription || ''),
                challenge: String(x.challenge || ''),
                solution: String(x.solution || ''),
                imageUrl: String(x.imageUrl || ''),
                videoUrl: String(x.videoUrl || ''),
                deliverables: Array.isArray(x.deliverables) ? x.deliverables : [],
                year: String(x.year || ''),
                sortOrder: Number(x.sortOrder) || 0,
              };
            })
            .sort((a, b) => a.sortOrder - b.sortOrder)
        : FALLBACK_BOOTSTRAP.projects;

    const pricing: PricingPlanDTO[] =
      pricingSnap.size > 0
        ? pricingSnap.docs
            .map((d) => {
              const x = d.data();
              return {
                id: d.id,
                category: String(x.category || ''),
                planName: String(x.planName || ''),
                priceLabel: String(x.priceLabel || ''),
                duration: String(x.duration || ''),
                description: String(x.description || ''),
                features: Array.isArray(x.features) ? x.features : [],
                isHighlighted: Boolean(x.isHighlighted),
                isSamplePrice: Boolean(x.isSamplePrice),
                sortOrder: Number(x.sortOrder) || 0,
              };
            })
            .sort((a, b) => a.sortOrder - b.sortOrder)
        : FALLBACK_BOOTSTRAP.pricing;

    const testimonials: TestimonialDTO[] =
      testimonialsSnap.size > 0
        ? testimonialsSnap.docs.map((d) => {
            const x = d.data();
            return {
              id: d.id,
              clientName: String(x.clientName || ''),
              company: String(x.company || ''),
              role: String(x.role || ''),
              avatarUrl: String(x.avatarUrl || ''),
              service: String(x.service || ''),
              review: String(x.review || ''),
              rating: Number(x.rating) || 5,
              createdAt: toIsoDate(x.createdAt),
            };
          })
        : FALLBACK_BOOTSTRAP.testimonials;

    const clientLogos: ClientLogoDTO[] = logosSnap.docs
      .map((d) => {
        const x = d.data();
        return {
          id: d.id,
          name: String(x.name || ''),
          logoUrl: String(x.logoUrl || ''),
          websiteUrl: String(x.websiteUrl || ''),
          sortOrder: Number(x.sortOrder) || 0,
        };
      })
      .sort((a, b) => a.sortOrder - b.sortOrder);

    const faqs: FaqDTO[] =
      faqsSnap.size > 0
        ? faqsSnap.docs
            .map((d) => {
              const x = d.data();
              return {
                id: d.id,
                category: String(x.category || 'General'),
                question: String(x.question || ''),
                answer: String(x.answer || ''),
                sortOrder: Number(x.sortOrder) || 0,
              };
            })
            .sort((a, b) => a.sortOrder - b.sortOrder)
        : FALLBACK_BOOTSTRAP.faqs;

    const assets: MediaAssetDTO[] =
      assetsSnap.size > 0
        ? assetsSnap.docs.map((d) => {
            const x = d.data();
            return {
              id: d.id,
              title: String(x.title || ''),
              assetType: String(x.assetType || 'image'),
              category: String(x.category || 'Uploads'),
              fileUrl: String(x.fileUrl || ''),
              description: String(x.description || ''),
              isPublicAsset: Boolean(x.isPublicAsset),
              createdAt: toIsoDate(x.createdAt),
            };
          })
        : FALLBACK_BOOTSTRAP.assets;

  return {
    settings,
    services,
    projects,
    pricing,
    testimonials,
    clientLogos,
    faqs,
    assets,
  };
}

// ===================================================
// ONE-TIME ADMIN SEEDING WHEN FIRESTORE IS EMPTY
// ===================================================
let seedInFlight: Promise<void> | null = null;

export async function seedFirestoreIfEmpty(): Promise<void> {
  if (seedInFlight) return seedInFlight;
  seedInFlight = (async () => {
    try {
      const settingsRef = doc(db, 'site_settings', 'main');
      const settingsSnap = await getDoc(settingsRef);
      if (!settingsSnap.exists()) {
        const s = FALLBACK_BOOTSTRAP.settings;
        await setDoc(settingsRef, {
          key: 'main',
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
          socialLinks: s.socialLinks,
          stats: s.stats,
          seoTitle: s.seoTitle,
          seoDescription: s.seoDescription,
          seoCanonical: s.seoCanonical,
          updatedAt: serverTimestamp(),
        });
      }

      const [svcSnap, projSnap, priceSnap, testSnap, faqSnap, assetSnap] = await Promise.all([
        getDocs(collection(db, 'services')),
        getDocs(collection(db, 'portfolio_projects')),
        getDocs(collection(db, 'pricing_plans')),
        getDocs(collection(db, 'testimonials')),
        getDocs(collection(db, 'faqs')),
        getDocs(collection(db, 'media_assets')),
      ]);

      if (svcSnap.empty) {
        await Promise.all(
          FALLBACK_BOOTSTRAP.services.map((s) =>
            setDoc(doc(db, 'services', String(s.id)), {
              slug: s.slug,
              numberLabel: s.numberLabel,
              title: s.title,
              shortDescription: s.shortDescription,
              fullDescription: s.fullDescription,
              imageUrl: s.imageUrl,
              deliverables: s.deliverables,
              timeline: s.timeline,
              sortOrder: s.sortOrder,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            })
          )
        );
      }

      if (projSnap.empty) {
        await Promise.all(
          FALLBACK_BOOTSTRAP.projects.map((p) =>
            setDoc(doc(db, 'portfolio_projects', String(p.id)), {
              slug: p.slug,
              title: p.title,
              clientName: p.clientName,
              category: p.category,
              shortDescription: p.shortDescription,
              fullDescription: p.fullDescription,
              challenge: p.challenge,
              solution: p.solution,
              imageUrl: p.imageUrl,
              videoUrl: p.videoUrl,
              deliverables: p.deliverables,
              year: p.year,
              sortOrder: p.sortOrder,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            })
          )
        );
      }

      if (priceSnap.empty) {
        await Promise.all(
          FALLBACK_BOOTSTRAP.pricing.map((pl) =>
            setDoc(doc(db, 'pricing_plans', String(pl.id)), {
              category: pl.category,
              planName: pl.planName,
              priceLabel: pl.priceLabel,
              duration: pl.duration,
              description: pl.description,
              features: pl.features,
              isHighlighted: pl.isHighlighted,
              isSamplePrice: pl.isSamplePrice,
              sortOrder: pl.sortOrder,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            })
          )
        );
      }

      if (testSnap.empty) {
        await Promise.all(
          FALLBACK_BOOTSTRAP.testimonials.map((t) =>
            setDoc(doc(db, 'testimonials', String(t.id)), {
              clientName: t.clientName,
              company: t.company,
              role: t.role,
              avatarUrl: t.avatarUrl,
              service: t.service,
              review: t.review,
              rating: t.rating,
              createdAt: serverTimestamp(),
            })
          )
        );
      }

      if (faqSnap.empty) {
        await Promise.all(
          FALLBACK_BOOTSTRAP.faqs.map((f) =>
            setDoc(doc(db, 'faqs', String(f.id)), {
              category: f.category,
              question: f.question,
              answer: f.answer,
              sortOrder: f.sortOrder,
              createdAt: serverTimestamp(),
            })
          )
        );
      }

      if (assetSnap.empty) {
        await Promise.all(
          FALLBACK_BOOTSTRAP.assets.map((a) =>
            setDoc(doc(db, 'media_assets', String(a.id)), {
              title: a.title,
              assetType: a.assetType === 'video' ? 'video' : 'image',
              category: a.category,
              fileUrl: a.fileUrl,
              description: a.description,
              isPublicAsset: Boolean(a.isPublicAsset),
              createdAt: serverTimestamp(),
            })
          )
        );
      }
    } catch (error) {
      seedInFlight = null;
      console.error('Firestore initial seed warning:', error);
    }
  })();
  return seedInFlight;
}

// ===================================================
// PUBLIC ENQUIRY SUBMISSION (ContactSection)
// ===================================================
export async function submitEnquiryToFirestore(input: {
  fullName: string;
  email: string;
  phone: string;
  companyName: string;
  websiteUrl: string;
  services: string[];
  budget: string;
  timeline: string;
  description: string;
}): Promise<{ id: string }> {
  const fullName = clampString(input.fullName, 120);
  const email = clampString(input.email, 254);
  const phone = clampString(input.phone, 32);
  const companyName = clampString(input.companyName, 140);
  const websiteUrl = sanitizeSafeUrl(input.websiteUrl, 500);
  const services = clampStringList(input.services, 12);
  const budget = clampString(input.budget, 100, 'Not specified') || 'Not specified';
  const timeline = clampString(input.timeline, 100, 'Flexible') || 'Flexible';
  const description = clampString(input.description, 3000);

  if (fullName.length < 2) throw new Error('Please enter your full name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Please enter a valid email address.');
  if (phone.replace(/[^0-9]/g, '').length < 7) throw new Error('Please enter a valid phone number.');
  if (services.length === 0) throw new Error('Please select at least one service.');
  if (description.length < 10) throw new Error('Please provide a brief project description (min 10 characters).');

  const id = makeDocId('enq');
  const path = `enquiries/${id}`;
  try {
    await setDoc(doc(db, 'enquiries', id), {
      fullName,
      email,
      phone,
      companyName,
      websiteUrl,
      services,
      budget,
      timeline,
      description,
      status: 'new',
      createdAt: serverTimestamp(),
    });
    return { id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ===================================================
// PROTECTED ADMIN CMS DISPATCHER (Direct Firebase Firestore)
// ===================================================
export async function executeFirestoreAdminRequest(
  url: string,
  options: RequestInit = {}
): Promise<Record<string, unknown>> {
  const method = (options.method || 'GET').toUpperCase();

  // 1. Settings PUT
  if (method === 'PUT' && url === '/api/admin/settings') {
    const p = JSON.parse(String(options.body || '{}'));
    const path = 'site_settings/main';
    try {
      const ref = doc(db, 'site_settings', 'main');
      const snap = await getDoc(ref);
      const cur = snap.exists() ? snap.data() : FALLBACK_BOOTSTRAP.settings;
      const payload = {
        key: 'main',
        brandName: clampString(p.brandName, 120) || String(cur.brandName || FALLBACK_BOOTSTRAP.settings.brandName),
        logoImageUrl:
          p.logoImageUrl !== undefined
            ? sanitizeSafeUrl(p.logoImageUrl, 750000)
            : String(cur.logoImageUrl || ''),
        heroHeadline:
          clampString(p.heroHeadline, 240) || String(cur.heroHeadline || FALLBACK_BOOTSTRAP.settings.heroHeadline),
        heroSubheadline:
          clampString(p.heroSubheadline, 600) ||
          String(cur.heroSubheadline || FALLBACK_BOOTSTRAP.settings.heroSubheadline),
        heroCtaText:
          clampString(p.heroCtaText, 80) || String(cur.heroCtaText || FALLBACK_BOOTSTRAP.settings.heroCtaText),
        heroVideoUrl:
          p.heroVideoUrl !== undefined
            ? sanitizeSafeUrl(p.heroVideoUrl, 2048)
            : String(cur.heroVideoUrl || ''),
        heroFallbackImage:
          p.heroFallbackImage !== undefined
            ? sanitizeSafeUrl(p.heroFallbackImage, 750000) || FALLBACK_BOOTSTRAP.settings.heroFallbackImage
            : String(cur.heroFallbackImage || FALLBACK_BOOTSTRAP.settings.heroFallbackImage),
        whatsappNumber:
          p.whatsappNumber !== undefined
            ? String(p.whatsappNumber).replace(/[^0-9+]/g, '').slice(0, 24)
            : String(cur.whatsappNumber || ''),
        whatsappPrefill:
          p.whatsappPrefill !== undefined
            ? clampString(p.whatsappPrefill, 500)
            : String(cur.whatsappPrefill || FALLBACK_BOOTSTRAP.settings.whatsappPrefill),
        contactEmail:
          clampString(p.contactEmail, 254) || String(cur.contactEmail || FALLBACK_BOOTSTRAP.settings.contactEmail),
        contactPhone:
          p.contactPhone !== undefined ? clampString(p.contactPhone, 40) : String(cur.contactPhone || ''),
        officeAddress:
          clampString(p.officeAddress, 300) || String(cur.officeAddress || FALLBACK_BOOTSTRAP.settings.officeAddress),
        socialLinks: Array.isArray(p.socialLinks)
          ? p.socialLinks.slice(0, 12).map((l: { label?: string; url?: string }) => ({
              label: clampString(l?.label, 60),
              url: sanitizeSafeUrl(l?.url, 500),
            }))
          : Array.isArray(cur.socialLinks)
            ? cur.socialLinks
            : FALLBACK_BOOTSTRAP.settings.socialLinks,
        stats: Array.isArray(p.stats)
          ? p.stats.slice(0, 10).map((st: { id?: string; value?: string; label?: string; note?: string }, i: number) => ({
              id: clampString(st?.id, 40) || `stat-${i + 1}`,
              value: clampString(st?.value, 32),
              label: clampString(st?.label, 120),
              note: clampString(st?.note, 180),
            }))
          : Array.isArray(cur.stats)
            ? cur.stats
            : FALLBACK_BOOTSTRAP.settings.stats,
        seoTitle: clampString(p.seoTitle, 180) || String(cur.seoTitle || FALLBACK_BOOTSTRAP.settings.seoTitle),
        seoDescription:
          clampString(p.seoDescription, 500) ||
          String(cur.seoDescription || FALLBACK_BOOTSTRAP.settings.seoDescription),
        seoCanonical:
          p.seoCanonical !== undefined ? sanitizeSafeUrl(p.seoCanonical, 500) : String(cur.seoCanonical || ''),
        updatedAt: serverTimestamp(),
      };

      if (snap.exists()) {
        const { key: _omitKey, ...updateFields } = payload;
        await updateDoc(ref, updateFields);
      } else {
        await setDoc(ref, payload);
      }
      return { settings: { id: 'main', ...payload } };
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }

  // 2. Enquiries GET / PATCH / DELETE
  if (method === 'GET' && url === '/api/admin/enquiries') {
    const path = 'enquiries';
    try {
      const snap = await getDocs(collection(db, 'enquiries'));
      const enquiries: EnquiryDTO[] = snap.docs
        .map((d) => {
          const x = d.data();
          return {
            id: d.id,
            fullName: String(x.fullName || ''),
            email: String(x.email || ''),
            phone: String(x.phone || ''),
            companyName: String(x.companyName || ''),
            websiteUrl: String(x.websiteUrl || ''),
            services: Array.isArray(x.services) ? x.services : [],
            budget: String(x.budget || ''),
            timeline: String(x.timeline || ''),
            description: String(x.description || ''),
            status: String(x.status || 'new'),
            createdAt: toIsoDate(x.createdAt),
          };
        })
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      return { enquiries };
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }

  const enqMatch = url.match(/^\/api\/admin\/enquiries\/([^/]+)$/);
  if (enqMatch) {
    const id = decodeURIComponent(enqMatch[1]);
    const path = `enquiries/${id}`;
    if (method === 'PATCH') {
      const b = JSON.parse(String(options.body || '{}'));
      const status = String(b.status || '');
      if (!['new', 'in_review', 'contacted', 'archived'].includes(status)) {
        throw new Error('Invalid enquiry status.');
      }
      try {
        await updateDoc(doc(db, 'enquiries', id), { status });
        return { ok: true };
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }
    if (method === 'DELETE') {
      try {
        await deleteDoc(doc(db, 'enquiries', id));
        return { ok: true };
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    }
  }

  // 3. Assets GET / Upload POST / DELETE
  if (method === 'GET' && url === '/api/admin/assets') {
    const path = 'media_assets';
    try {
      const snap = await getDocs(collection(db, 'media_assets'));
      const assets: MediaAssetDTO[] = snap.docs
        .map((d) => {
          const x = d.data();
          return {
            id: d.id,
            title: String(x.title || ''),
            assetType: String(x.assetType || 'image'),
            category: String(x.category || 'Uploads'),
            fileUrl: String(x.fileUrl || ''),
            description: String(x.description || ''),
            isPublicAsset: Boolean(x.isPublicAsset),
            createdAt: toIsoDate(x.createdAt),
          };
        })
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      return { assets };
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }

  if (method === 'POST' && url === '/api/admin/upload') {
    const formData = options.body as FormData;
    const file = formData.get('file');
    if (!(file instanceof File)) {
      throw new Error('No file selected.');
    }
    const fileUrl = await compressImageToDataUrl(file);
    const id = makeDocId('asset');
    const title = clampString(formData.get('title'), 180) || clampString(file.name, 180, 'Uploaded Image');
    const category = clampString(formData.get('category'), 80) || 'Uploads';
    const description = clampString(formData.get('description'), 600);
    const isPublicAsset = String(formData.get('isPublicAsset') || 'false') === 'true';

    const path = `media_assets/${id}`;
    try {
      await setDoc(doc(db, 'media_assets', id), {
        title,
        assetType: 'image',
        category,
        fileUrl,
        description,
        isPublicAsset,
        createdAt: serverTimestamp(),
      });
      return {
        fileUrl,
        asset: {
          id,
          title,
          assetType: 'image',
          category,
          fileUrl,
          description,
          isPublicAsset,
          createdAt: new Date().toISOString(),
        },
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }

  const assetMatch = url.match(/^\/api\/admin\/assets\/([^/]+)$/);
  if (assetMatch && method === 'DELETE') {
    const id = decodeURIComponent(assetMatch[1]);
    const path = `media_assets/${id}`;
    try {
      await deleteDoc(doc(db, 'media_assets', id));
      return { ok: true };
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }

  // 4. Services POST / DELETE
  if (method === 'POST' && url === '/api/admin/services') {
    const b = JSON.parse(String(options.body || '{}'));
    const id = makeDocId('svc');
    const path = `services/${id}`;
    try {
      await setDoc(doc(db, 'services', id), {
        slug: slugify(b.slug || b.title, 'service'),
        numberLabel: clampString(b.numberLabel, 10, '07') || '07',
        title: clampString(b.title, 140) || 'New Service',
        shortDescription: clampString(b.shortDescription, 500),
        fullDescription: clampString(b.fullDescription, 4000),
        imageUrl: sanitizeSafeUrl(b.imageUrl, 750000),
        deliverables: clampStringList(b.deliverables, 20),
        timeline: clampString(b.timeline, 100),
        sortOrder: Math.max(0, Math.min(10000, Number(b.sortOrder) || 0)),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { ok: true, id };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
  const svcMatch = url.match(/^\/api\/admin\/services\/([^/]+)$/);
  if (svcMatch && method === 'DELETE') {
    const id = decodeURIComponent(svcMatch[1]);
    const path = `services/${id}`;
    try {
      await deleteDoc(doc(db, 'services', id));
      return { ok: true };
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }

  // 5. Portfolio Projects POST / DELETE
  if (method === 'POST' && url === '/api/admin/projects') {
    const b = JSON.parse(String(options.body || '{}'));
    const id = makeDocId('proj');
    const path = `portfolio_projects/${id}`;
    try {
      await setDoc(doc(db, 'portfolio_projects', id), {
        slug: slugify(b.slug || b.title, 'project'),
        title: clampString(b.title, 140) || 'New Project',
        clientName: clampString(b.clientName, 120),
        category: clampString(b.category, 80) || 'Website Design',
        shortDescription: clampString(b.shortDescription, 500),
        fullDescription: clampString(b.fullDescription, 4000),
        challenge: clampString(b.challenge, 2000),
        solution: clampString(b.solution, 2000),
        imageUrl: sanitizeSafeUrl(b.imageUrl, 750000),
        videoUrl: sanitizeSafeUrl(b.videoUrl, 2048),
        deliverables: clampStringList(b.deliverables, 20),
        year: clampString(b.year, 16) || String(new Date().getFullYear()),
        sortOrder: Math.max(0, Math.min(10000, Number(b.sortOrder) || 0)),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { ok: true, id };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
  const projMatch = url.match(/^\/api\/admin\/projects\/([^/]+)$/);
  if (projMatch && method === 'DELETE') {
    const id = decodeURIComponent(projMatch[1]);
    const path = `portfolio_projects/${id}`;
    try {
      await deleteDoc(doc(db, 'portfolio_projects', id));
      return { ok: true };
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }

  // 6. Pricing Plans POST / DELETE
  if (method === 'POST' && url === '/api/admin/pricing') {
    const b = JSON.parse(String(options.body || '{}'));
    const id = makeDocId('plan');
    const path = `pricing_plans/${id}`;
    try {
      await setDoc(doc(db, 'pricing_plans', id), {
        category: clampString(b.category, 80) || 'Website Development',
        planName: clampString(b.planName, 120) || 'New Plan',
        priceLabel: clampString(b.priceLabel, 60) || 'Custom',
        duration: clampString(b.duration, 60),
        description: clampString(b.description, 600),
        features: clampStringList(b.features, 25),
        isHighlighted: Boolean(b.isHighlighted),
        isSamplePrice: Boolean(b.isSamplePrice),
        sortOrder: Math.max(0, Math.min(10000, Number(b.sortOrder) || 0)),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { ok: true, id };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
  const priceMatch = url.match(/^\/api\/admin\/pricing\/([^/]+)$/);
  if (priceMatch && method === 'DELETE') {
    const id = decodeURIComponent(priceMatch[1]);
    const path = `pricing_plans/${id}`;
    try {
      await deleteDoc(doc(db, 'pricing_plans', id));
      return { ok: true };
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }

  // 7. Testimonials POST / DELETE
  if (method === 'POST' && url === '/api/admin/testimonials') {
    const b = JSON.parse(String(options.body || '{}'));
    const id = makeDocId('test');
    const path = `testimonials/${id}`;
    try {
      await setDoc(doc(db, 'testimonials', id), {
        clientName: clampString(b.clientName, 120) || 'Client',
        company: clampString(b.company, 120),
        role: clampString(b.role, 120),
        avatarUrl: sanitizeSafeUrl(b.avatarUrl, 750000),
        service: clampString(b.service, 120),
        review: clampString(b.review, 1500) || 'Great work.',
        rating: Math.min(5, Math.max(1, Number(b.rating) || 5)),
        createdAt: serverTimestamp(),
      });
      return { ok: true, id };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
  const testMatch = url.match(/^\/api\/admin\/testimonials\/([^/]+)$/);
  if (testMatch && method === 'DELETE') {
    const id = decodeURIComponent(testMatch[1]);
    const path = `testimonials/${id}`;
    try {
      await deleteDoc(doc(db, 'testimonials', id));
      return { ok: true };
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }

  // 8. Client Logos POST / DELETE
  if (method === 'POST' && url === '/api/admin/logos') {
    const b = JSON.parse(String(options.body || '{}'));
    const id = makeDocId('logo');
    const path = `client_logos/${id}`;
    try {
      await setDoc(doc(db, 'client_logos', id), {
        name: clampString(b.name, 120) || 'Client Brand',
        logoUrl: sanitizeSafeUrl(b.logoUrl, 750000),
        websiteUrl: sanitizeSafeUrl(b.websiteUrl, 500),
        sortOrder: Math.max(0, Math.min(10000, Number(b.sortOrder) || 0)),
        createdAt: serverTimestamp(),
      });
      return { ok: true, id };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
  const logoMatch = url.match(/^\/api\/admin\/logos\/([^/]+)$/);
  if (logoMatch && method === 'DELETE') {
    const id = decodeURIComponent(logoMatch[1]);
    const path = `client_logos/${id}`;
    try {
      await deleteDoc(doc(db, 'client_logos', id));
      return { ok: true };
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }

  // 9. FAQs POST / DELETE
  if (method === 'POST' && url === '/api/admin/faqs') {
    const b = JSON.parse(String(options.body || '{}'));
    const id = makeDocId('faq');
    const path = `faqs/${id}`;
    try {
      await setDoc(doc(db, 'faqs', id), {
        category: clampString(b.category, 80) || 'General',
        question: clampString(b.question, 300) || 'Question',
        answer: clampString(b.answer, 2000) || 'Answer',
        sortOrder: Math.max(0, Math.min(10000, Number(b.sortOrder) || 0)),
        createdAt: serverTimestamp(),
      });
      return { ok: true, id };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
  const faqMatch = url.match(/^\/api\/admin\/faqs\/([^/]+)$/);
  if (faqMatch && method === 'DELETE') {
    const id = decodeURIComponent(faqMatch[1]);
    const path = `faqs/${id}`;
    try {
      await deleteDoc(doc(db, 'faqs', id));
      return { ok: true };
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }

  throw new Error(`Unsupported admin action: ${method} ${url}`);
}
