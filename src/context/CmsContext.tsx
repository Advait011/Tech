import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import type { BootstrapPayload } from '../types/cms';
import {
  DEFAULT_FAQS,
  DEFAULT_MEDIA_ASSETS,
  DEFAULT_PRICING_PLANS,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
} from '../db/seedData';

interface CmsContextValue {
  data: BootstrapPayload;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const FALLBACK_BOOTSTRAP: BootstrapPayload = {
  settings: {
    id: 0,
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
    id: idx + 1,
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
    id: idx + 1,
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
    id: idx + 1,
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
  testimonials: [],
  clientLogos: [],
  faqs: DEFAULT_FAQS.map((f, idx) => ({ id: idx + 1, ...f })),
  assets: DEFAULT_MEDIA_ASSETS.map((a, idx) => ({ id: idx + 1, ...a })),
};

const CmsContext = createContext<CmsContextValue | null>(null);

export function CmsProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<BootstrapPayload>(FALLBACK_BOOTSTRAP);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap');
      if (!res.ok) throw new Error('Failed to load agency content');
      const payload = (await res.json()) as BootstrapPayload;
      setData(payload);
      setError(null);
    } catch (err) {
      console.error('CMS bootstrap error:', err);
      setError('Showing cached studio content.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <CmsContext.Provider value={{ data, loading, error, refresh }}>
      {children}
    </CmsContext.Provider>
  );
}

export function useCms() {
  const ctx = useContext(CmsContext);
  if (!ctx) throw new Error('useCms must be used inside CmsProvider');
  return ctx;
}
