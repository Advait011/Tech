import { asc, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  clientLogos,
  enquiries,
  faqs,
  mediaAssets,
  portfolioProjects,
  pricingPlans,
  services,
  siteSettings,
  testimonials,
  users,
} from './schema.ts';
import {
  DEFAULT_FAQS,
  DEFAULT_MEDIA_ASSETS,
  DEFAULT_PRICING_PLANS,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TESTIMONIALS,
} from './seedData.ts';
import type {
  AgencyStat,
  BootstrapPayload,
  ClientLogoDTO,
  EnquiryDTO,
  FaqDTO,
  MediaAssetDTO,
  PortfolioProjectDTO,
  PricingPlanDTO,
  ServiceDTO,
  SiteSettingsDTO,
  SocialLink,
  TestimonialDTO,
} from '../types/cms.ts';

const OWNER_ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'salartechmedia@gmail.com').toLowerCase();

function safeJsonParse<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function sanitizeUrl(url: string): string {
  const trimmed = (url || '').trim();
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

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = (async () => {
      try {
        const existingSettings = await db
          .select({ id: siteSettings.id })
          .from(siteSettings)
          .where(eq(siteSettings.key, 'main'))
          .limit(1);

        if (existingSettings.length === 0) {
          await db
            .insert(siteSettings)
            .values(DEFAULT_SITE_SETTINGS)
            .onConflictDoNothing({ target: siteSettings.key });
        }

        const existingServices = await db
          .select({ id: services.id })
          .from(services)
          .limit(1);
        if (existingServices.length === 0) {
          await db
            .insert(services)
            .values(DEFAULT_SERVICES)
            .onConflictDoNothing({ target: services.slug });
        }

        const existingProjects = await db
          .select({ id: portfolioProjects.id })
          .from(portfolioProjects)
          .limit(1);
        if (existingProjects.length === 0) {
          await db
            .insert(portfolioProjects)
            .values(DEFAULT_PROJECTS)
            .onConflictDoNothing({ target: portfolioProjects.slug });
        }

        const existingPricing = await db
          .select({ id: pricingPlans.id })
          .from(pricingPlans)
          .limit(1);
        if (existingPricing.length === 0) {
          await db.insert(pricingPlans).values(DEFAULT_PRICING_PLANS);
        }

        const existingFaqs = await db
          .select({ id: faqs.id })
          .from(faqs)
          .limit(1);
        if (existingFaqs.length === 0) {
          await db.insert(faqs).values(DEFAULT_FAQS);
        }

        const existingAssets = await db
          .select({ id: mediaAssets.id })
          .from(mediaAssets)
          .limit(1);
        if (existingAssets.length === 0) {
          await db.insert(mediaAssets).values(DEFAULT_MEDIA_ASSETS);
        }

        const existingTestimonials = await db
          .select({ id: testimonials.id })
          .from(testimonials)
          .limit(1);
        if (existingTestimonials.length === 0) {
          await db.insert(testimonials).values(DEFAULT_TESTIMONIALS);
        }
      } catch (error) {
        seedPromise = null;
        console.error('Database seed failed:', error);
        throw new Error('Failed to initialize site content.', { cause: error });
      }
    })();
  }
  return seedPromise;
}

export async function getOrCreateUser(uid: string, email: string) {
  try {
    const normalizedEmail = (email || '').toLowerCase();
    const existingUsers = await db.select({ id: users.id, role: users.role }).from(users);
    const hasAdmin = existingUsers.some((u) => u.role === 'admin');
    const shouldBeAdmin = normalizedEmail === OWNER_ADMIN_EMAIL || !hasAdmin;

    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing.length > 0) {
      if (normalizedEmail === OWNER_ADMIN_EMAIL && existing[0].role !== 'admin') {
        const updated = await db
          .update(users)
          .set({ email: normalizedEmail, role: 'admin' })
          .where(eq(users.uid, uid))
          .returning();
        return updated[0];
      }
      return existing[0];
    }

    const result = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        role: shouldBeAdmin ? 'admin' : 'viewer',
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email: normalizedEmail },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('getOrCreateUser failed:', error);
    throw new Error('Authentication synchronization failed.', { cause: error });
  }
}

function mapSettings(row: typeof siteSettings.$inferSelect): SiteSettingsDTO {
  return {
    id: row.id,
    key: row.key,
    brandName: row.brandName,
    logoImageUrl: row.logoImageUrl,
    heroHeadline: row.heroHeadline,
    heroSubheadline: row.heroSubheadline,
    heroCtaText: row.heroCtaText,
    heroVideoUrl: row.heroVideoUrl,
    heroFallbackImage: row.heroFallbackImage,
    whatsappNumber: row.whatsappNumber,
    whatsappPrefill: row.whatsappPrefill,
    contactEmail: row.contactEmail,
    contactPhone: row.contactPhone,
    officeAddress: row.officeAddress,
    socialLinks: safeJsonParse<SocialLink[]>(row.socialLinksJson, []),
    stats: safeJsonParse<AgencyStat[]>(row.statsJson, []),
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    seoCanonical: row.seoCanonical,
  };
}

function mapService(row: typeof services.$inferSelect): ServiceDTO {
  return {
    id: row.id,
    slug: row.slug,
    numberLabel: row.numberLabel,
    title: row.title,
    shortDescription: row.shortDescription,
    fullDescription: row.fullDescription,
    imageUrl: row.imageUrl,
    deliverables: safeJsonParse<string[]>(row.deliverablesJson, []),
    timeline: row.timeline,
    sortOrder: row.sortOrder,
  };
}

function mapProject(row: typeof portfolioProjects.$inferSelect): PortfolioProjectDTO {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    clientName: row.clientName,
    category: row.category,
    shortDescription: row.shortDescription,
    fullDescription: row.fullDescription,
    challenge: row.challenge,
    solution: row.solution,
    imageUrl: row.imageUrl,
    videoUrl: row.videoUrl,
    deliverables: safeJsonParse<string[]>(row.deliverablesJson, []),
    year: row.year,
    sortOrder: row.sortOrder,
  };
}

function mapPricing(row: typeof pricingPlans.$inferSelect): PricingPlanDTO {
  return {
    id: row.id,
    category: row.category,
    planName: row.planName,
    priceLabel: row.priceLabel,
    duration: row.duration,
    description: row.description,
    features: safeJsonParse<string[]>(row.featuresJson, []),
    isHighlighted: row.isHighlighted,
    isSamplePrice: row.isSamplePrice,
    sortOrder: row.sortOrder,
  };
}

function mapTestimonial(row: typeof testimonials.$inferSelect): TestimonialDTO {
  return {
    id: row.id,
    clientName: row.clientName,
    company: row.company,
    role: row.role,
    avatarUrl: row.avatarUrl,
    service: row.service,
    review: row.review,
    rating: row.rating,
    createdAt: row.createdAt ? row.createdAt.toISOString() : null,
  };
}

function mapLogo(row: typeof clientLogos.$inferSelect): ClientLogoDTO {
  return {
    id: row.id,
    name: row.name,
    logoUrl: row.logoUrl,
    websiteUrl: row.websiteUrl,
    sortOrder: row.sortOrder,
  };
}

function mapFaq(row: typeof faqs.$inferSelect): FaqDTO {
  return {
    id: row.id,
    category: row.category,
    question: row.question,
    answer: row.answer,
    sortOrder: row.sortOrder,
  };
}

function mapEnquiry(row: typeof enquiries.$inferSelect): EnquiryDTO {
  return {
    id: row.id,
    fullName: row.fullName,
    email: row.email,
    phone: row.phone,
    companyName: row.companyName,
    websiteUrl: row.websiteUrl,
    services: safeJsonParse<string[]>(row.servicesJson, []),
    budget: row.budget,
    timeline: row.timeline,
    description: row.description,
    status: row.status,
    createdAt: row.createdAt ? row.createdAt.toISOString() : null,
  };
}

function mapAsset(row: typeof mediaAssets.$inferSelect): MediaAssetDTO {
  return {
    id: row.id,
    title: row.title,
    assetType: row.assetType,
    category: row.category,
    fileUrl: row.fileUrl,
    description: row.description,
    isPublicAsset: row.isPublicAsset,
    createdAt: row.createdAt ? row.createdAt.toISOString() : null,
  };
}

function getFallbackBootstrapData(): BootstrapPayload {
  return {
    settings: mapSettings({ id: 0, ...DEFAULT_SITE_SETTINGS, updatedAt: new Date() }),
    services: DEFAULT_SERVICES.map((s, idx) => mapService({ id: idx + 1, ...s })),
    projects: DEFAULT_PROJECTS.map((p, idx) => mapProject({ id: idx + 1, ...p })),
    pricing: DEFAULT_PRICING_PLANS.map((pl, idx) => mapPricing({ id: idx + 1, ...pl })),
    testimonials: DEFAULT_TESTIMONIALS.map((t, idx) =>
      mapTestimonial({ id: idx + 1, ...t, createdAt: new Date() })
    ),
    clientLogos: [],
    faqs: DEFAULT_FAQS.map((f, idx) => mapFaq({ id: idx + 1, ...f })),
    assets: DEFAULT_MEDIA_ASSETS.map((a, idx) =>
      mapAsset({ id: idx + 1, ...a, createdAt: new Date() })
    ),
  };
}

export async function getBootstrapData(): Promise<BootstrapPayload> {
  if (!process.env.SQL_HOST) {
    return getFallbackBootstrapData();
  }

  try {
    await ensureSeeded();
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
      db
        .select()
        .from(portfolioProjects)
        .orderBy(asc(portfolioProjects.sortOrder), desc(portfolioProjects.id)),
      db.select().from(pricingPlans).orderBy(asc(pricingPlans.sortOrder), asc(pricingPlans.id)),
      db.select().from(testimonials).orderBy(desc(testimonials.id)),
      db.select().from(clientLogos).orderBy(asc(clientLogos.sortOrder), asc(clientLogos.id)),
      db.select().from(faqs).orderBy(asc(faqs.sortOrder), asc(faqs.id)),
      db
        .select()
        .from(mediaAssets)
        .where(eq(mediaAssets.isPublicAsset, true))
        .orderBy(desc(mediaAssets.id)),
    ]);

    const settings = settingsRows[0]
      ? mapSettings(settingsRows[0])
      : mapSettings({ id: 0, ...DEFAULT_SITE_SETTINGS, updatedAt: new Date() });

    return {
      settings,
      services: serviceRows.map(mapService),
      projects: projectRows.map(mapProject),
      pricing: pricingRows.map(mapPricing),
      testimonials: testimonialRows.map(mapTestimonial),
      clientLogos: logoRows.map(mapLogo),
      faqs: faqRows.map(mapFaq),
      assets: assetRows.map(mapAsset),
    };
  } catch (error) {
    console.warn('getBootstrapData falling back to default content:', error);
    return getFallbackBootstrapData();
  }
}

export async function updateSiteSettings(payload: Partial<SiteSettingsDTO>): Promise<SiteSettingsDTO> {
  try {
    await ensureSeeded();
    const existingRows = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.key, 'main'))
      .limit(1);

    const current = existingRows[0] || { ...DEFAULT_SITE_SETTINGS };

    const updateValues = {
      brandName: payload.brandName?.trim() || current.brandName,
      logoImageUrl:
        payload.logoImageUrl !== undefined ? sanitizeUrl(payload.logoImageUrl) : current.logoImageUrl,
      heroHeadline: payload.heroHeadline?.trim() || current.heroHeadline,
      heroSubheadline: payload.heroSubheadline?.trim() || current.heroSubheadline,
      heroCtaText: payload.heroCtaText?.trim() || current.heroCtaText,
      heroVideoUrl:
        payload.heroVideoUrl !== undefined ? sanitizeUrl(payload.heroVideoUrl) : current.heroVideoUrl,
      heroFallbackImage:
        payload.heroFallbackImage !== undefined
          ? sanitizeUrl(payload.heroFallbackImage) || current.heroFallbackImage
          : current.heroFallbackImage,
      whatsappNumber:
        payload.whatsappNumber !== undefined
          ? payload.whatsappNumber.replace(/[^0-9+]/g, '').slice(0, 20)
          : current.whatsappNumber,
      whatsappPrefill:
        payload.whatsappPrefill !== undefined ? payload.whatsappPrefill.trim() : current.whatsappPrefill,
      contactEmail: payload.contactEmail?.trim() || current.contactEmail,
      contactPhone:
        payload.contactPhone !== undefined ? payload.contactPhone.trim() : current.contactPhone,
      officeAddress: payload.officeAddress?.trim() || current.officeAddress,
      socialLinksJson:
        payload.socialLinks !== undefined
          ? JSON.stringify(
              payload.socialLinks.map((s) => ({
                label: String(s.label || '').trim(),
                url: sanitizeUrl(String(s.url || '')),
              }))
            )
          : current.socialLinksJson,
      statsJson:
        payload.stats !== undefined
          ? JSON.stringify(
              payload.stats.map((st) => ({
                id: String(st.id || ''),
                value: String(st.value || '').trim(),
                label: String(st.label || '').trim(),
                note: String(st.note || '').trim(),
              }))
            )
          : current.statsJson,
      seoTitle: payload.seoTitle?.trim() || current.seoTitle,
      seoDescription: payload.seoDescription?.trim() || current.seoDescription,
      seoCanonical:
        payload.seoCanonical !== undefined ? sanitizeUrl(payload.seoCanonical) : current.seoCanonical,
      updatedAt: new Date(),
    };

    const updated = await db
      .update(siteSettings)
      .set(updateValues)
      .where(eq(siteSettings.key, 'main'))
      .returning();

    return mapSettings(updated[0]);
  } catch (error) {
    console.error('updateSiteSettings failed:', error);
    throw new Error('Failed to update site settings.', { cause: error });
  }
}

export async function createEnquiry(input: {
  fullName: string;
  email: string;
  phone: string;
  companyName?: string;
  websiteUrl?: string;
  services: string[];
  budget: string;
  timeline: string;
  description: string;
}): Promise<EnquiryDTO> {
  try {
    const inserted = await db
      .insert(enquiries)
      .values({
        fullName: input.fullName.trim(),
        email: input.email.trim(),
        phone: input.phone.trim(),
        companyName: (input.companyName || '').trim(),
        websiteUrl: sanitizeUrl(input.websiteUrl || ''),
        servicesJson: JSON.stringify(input.services),
        budget: input.budget.trim(),
        timeline: input.timeline.trim(),
        description: input.description.trim(),
        status: 'new',
      })
      .returning();

    return mapEnquiry(inserted[0]);
  } catch (error) {
    console.error('createEnquiry failed:', error);
    throw new Error('Failed to submit project enquiry.', { cause: error });
  }
}

export async function listEnquiries(): Promise<EnquiryDTO[]> {
  if (!process.env.SQL_HOST) return [];
  try {
    const rows = await db.select().from(enquiries).orderBy(desc(enquiries.createdAt));
    return rows.map(mapEnquiry);
  } catch (error) {
    console.error('listEnquiries failed:', error);
    throw new Error('Failed to load project enquiries.', { cause: error });
  }
}

export async function updateEnquiryStatus(id: number, status: string): Promise<EnquiryDTO | null> {
  try {
    const updated = await db
      .update(enquiries)
      .set({ status })
      .where(eq(enquiries.id, id))
      .returning();
    return updated[0] ? mapEnquiry(updated[0]) : null;
  } catch (error) {
    console.error('updateEnquiryStatus failed:', error);
    throw new Error('Failed to update enquiry status.', { cause: error });
  }
}

export async function deleteEnquiry(id: number): Promise<void> {
  try {
    await db.delete(enquiries).where(eq(enquiries.id, id));
  } catch (error) {
    console.error('deleteEnquiry failed:', error);
    throw new Error('Failed to delete enquiry.', { cause: error });
  }
}

// Services CRUD
export async function upsertService(
  id: number | null,
  input: Omit<ServiceDTO, 'id'>
): Promise<ServiceDTO> {
  try {
    const slug =
      input.slug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/(^-|-$)/g, '') || `service-${Date.now()}`;

    const values = {
      slug,
      numberLabel: input.numberLabel.trim() || '01',
      title: input.title.trim(),
      shortDescription: input.shortDescription.trim(),
      fullDescription: input.fullDescription.trim(),
      imageUrl: sanitizeUrl(input.imageUrl),
      deliverablesJson: JSON.stringify(input.deliverables),
      timeline: input.timeline.trim() || '2–4 Weeks',
      sortOrder: Number.isFinite(input.sortOrder) ? input.sortOrder : 0,
    };

    if (id) {
      const updated = await db.update(services).set(values).where(eq(services.id, id)).returning();
      return mapService(updated[0]);
    }
    const inserted = await db.insert(services).values(values).returning();
    return mapService(inserted[0]);
  } catch (error) {
    console.error('upsertService failed:', error);
    throw new Error('Failed to save service.', { cause: error });
  }
}

export async function deleteService(id: number): Promise<void> {
  try {
    await db.delete(services).where(eq(services.id, id));
  } catch (error) {
    console.error('deleteService failed:', error);
    throw new Error('Failed to delete service.', { cause: error });
  }
}

// Portfolio CRUD
export async function upsertProject(
  id: number | null,
  input: Omit<PortfolioProjectDTO, 'id'>
): Promise<PortfolioProjectDTO> {
  try {
    const slug =
      input.slug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/(^-|-$)/g, '') || `project-${Date.now()}`;

    const values = {
      slug,
      title: input.title.trim(),
      clientName: input.clientName.trim(),
      category: input.category.trim(),
      shortDescription: input.shortDescription.trim(),
      fullDescription: input.fullDescription.trim(),
      challenge: input.challenge.trim(),
      solution: input.solution.trim(),
      imageUrl: sanitizeUrl(input.imageUrl),
      videoUrl: sanitizeUrl(input.videoUrl || ''),
      deliverablesJson: JSON.stringify(input.deliverables),
      year: input.year.trim() || String(new Date().getFullYear()),
      sortOrder: Number.isFinite(input.sortOrder) ? input.sortOrder : 0,
    };

    if (id) {
      const updated = await db
        .update(portfolioProjects)
        .set(values)
        .where(eq(portfolioProjects.id, id))
        .returning();
      return mapProject(updated[0]);
    }
    const inserted = await db.insert(portfolioProjects).values(values).returning();
    return mapProject(inserted[0]);
  } catch (error) {
    console.error('upsertProject failed:', error);
    throw new Error('Failed to save portfolio project.', { cause: error });
  }
}

export async function deleteProject(id: number): Promise<void> {
  try {
    await db.delete(portfolioProjects).where(eq(portfolioProjects.id, id));
  } catch (error) {
    console.error('deleteProject failed:', error);
    throw new Error('Failed to delete portfolio project.', { cause: error });
  }
}

// Pricing CRUD
export async function upsertPricingPlan(
  id: number | null,
  input: Omit<PricingPlanDTO, 'id'>
): Promise<PricingPlanDTO> {
  try {
    const values = {
      category: input.category.trim(),
      planName: input.planName.trim(),
      priceLabel: input.priceLabel.trim(),
      duration: input.duration.trim(),
      description: input.description.trim(),
      featuresJson: JSON.stringify(input.features),
      isHighlighted: Boolean(input.isHighlighted),
      isSamplePrice: Boolean(input.isSamplePrice),
      sortOrder: Number.isFinite(input.sortOrder) ? input.sortOrder : 0,
    };

    if (id) {
      const updated = await db
        .update(pricingPlans)
        .set(values)
        .where(eq(pricingPlans.id, id))
        .returning();
      return mapPricing(updated[0]);
    }
    const inserted = await db.insert(pricingPlans).values(values).returning();
    return mapPricing(inserted[0]);
  } catch (error) {
    console.error('upsertPricingPlan failed:', error);
    throw new Error('Failed to save pricing plan.', { cause: error });
  }
}

export async function deletePricingPlan(id: number): Promise<void> {
  try {
    await db.delete(pricingPlans).where(eq(pricingPlans.id, id));
  } catch (error) {
    console.error('deletePricingPlan failed:', error);
    throw new Error('Failed to delete pricing plan.', { cause: error });
  }
}

// Testimonials CRUD
export async function upsertTestimonial(
  id: number | null,
  input: Omit<TestimonialDTO, 'id' | 'createdAt'>
): Promise<TestimonialDTO> {
  try {
    const values = {
      clientName: input.clientName.trim(),
      company: input.company.trim(),
      role: (input.role || '').trim(),
      avatarUrl: sanitizeUrl(input.avatarUrl || ''),
      service: input.service.trim(),
      review: input.review.trim(),
      rating: Math.min(5, Math.max(1, Number(input.rating) || 5)),
    };

    if (id) {
      const updated = await db
        .update(testimonials)
        .set(values)
        .where(eq(testimonials.id, id))
        .returning();
      return mapTestimonial(updated[0]);
    }
    const inserted = await db.insert(testimonials).values(values).returning();
    return mapTestimonial(inserted[0]);
  } catch (error) {
    console.error('upsertTestimonial failed:', error);
    throw new Error('Failed to save testimonial.', { cause: error });
  }
}

export async function deleteTestimonial(id: number): Promise<void> {
  try {
    await db.delete(testimonials).where(eq(testimonials.id, id));
  } catch (error) {
    console.error('deleteTestimonial failed:', error);
    throw new Error('Failed to delete testimonial.', { cause: error });
  }
}

// Client Logos CRUD
export async function upsertClientLogo(
  id: number | null,
  input: Omit<ClientLogoDTO, 'id'>
): Promise<ClientLogoDTO> {
  try {
    const values = {
      name: input.name.trim(),
      logoUrl: sanitizeUrl(input.logoUrl || ''),
      websiteUrl: sanitizeUrl(input.websiteUrl || ''),
      sortOrder: Number.isFinite(input.sortOrder) ? input.sortOrder : 0,
    };

    if (id) {
      const updated = await db
        .update(clientLogos)
        .set(values)
        .where(eq(clientLogos.id, id))
        .returning();
      return mapLogo(updated[0]);
    }
    const inserted = await db.insert(clientLogos).values(values).returning();
    return mapLogo(inserted[0]);
  } catch (error) {
    console.error('upsertClientLogo failed:', error);
    throw new Error('Failed to save client logo.', { cause: error });
  }
}

export async function deleteClientLogo(id: number): Promise<void> {
  try {
    await db.delete(clientLogos).where(eq(clientLogos.id, id));
  } catch (error) {
    console.error('deleteClientLogo failed:', error);
    throw new Error('Failed to delete client logo.', { cause: error });
  }
}

// FAQs CRUD
export async function upsertFaq(
  id: number | null,
  input: Omit<FaqDTO, 'id'>
): Promise<FaqDTO> {
  try {
    const values = {
      category: input.category.trim(),
      question: input.question.trim(),
      answer: input.answer.trim(),
      sortOrder: Number.isFinite(input.sortOrder) ? input.sortOrder : 0,
    };

    if (id) {
      const updated = await db.update(faqs).set(values).where(eq(faqs.id, id)).returning();
      return mapFaq(updated[0]);
    }
    const inserted = await db.insert(faqs).values(values).returning();
    return mapFaq(inserted[0]);
  } catch (error) {
    console.error('upsertFaq failed:', error);
    throw new Error('Failed to save FAQ.', { cause: error });
  }
}

export async function deleteFaq(id: number): Promise<void> {
  try {
    await db.delete(faqs).where(eq(faqs.id, id));
  } catch (error) {
    console.error('deleteFaq failed:', error);
    throw new Error('Failed to delete FAQ.', { cause: error });
  }
}

// Media Assets CRUD
export async function listAllMediaAssets(): Promise<MediaAssetDTO[]> {
  if (!process.env.SQL_HOST) {
    return DEFAULT_MEDIA_ASSETS.map((a, idx) =>
      mapAsset({ id: idx + 1, ...a, createdAt: new Date() })
    );
  }
  try {
    const rows = await db.select().from(mediaAssets).orderBy(desc(mediaAssets.id));
    return rows.map(mapAsset);
  } catch (error) {
    console.error('listAllMediaAssets failed:', error);
    throw new Error('Failed to load media assets.', { cause: error });
  }
}

export async function createMediaAsset(
  input: Omit<MediaAssetDTO, 'id' | 'createdAt'>
): Promise<MediaAssetDTO> {
  try {
    const inserted = await db
      .insert(mediaAssets)
      .values({
        title: input.title.trim(),
        assetType: input.assetType.trim(),
        category: input.category.trim(),
        fileUrl: sanitizeUrl(input.fileUrl),
        description: (input.description || '').trim(),
        isPublicAsset: Boolean(input.isPublicAsset),
      })
      .returning();
    return mapAsset(inserted[0]);
  } catch (error) {
    console.error('createMediaAsset failed:', error);
    throw new Error('Failed to save media asset.', { cause: error });
  }
}

export async function deleteMediaAsset(id: number): Promise<void> {
  try {
    await db.delete(mediaAssets).where(eq(mediaAssets.id, id));
  } catch (error) {
    console.error('deleteMediaAsset failed:', error);
    throw new Error('Failed to delete media asset.', { cause: error });
  }
}
