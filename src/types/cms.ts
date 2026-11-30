export interface SocialLink {
  label: string;
  url: string;
}

export interface AgencyStat {
  id: string;
  value: string;
  label: string;
  note: string;
}

export interface SiteSettingsDTO {
  id: string | number;
  key: string;
  brandName: string;
  logoImageUrl: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroCtaText: string;
  heroVideoUrl: string;
  heroFallbackImage: string;
  whatsappNumber: string;
  whatsappPrefill: string;
  contactEmail: string;
  contactPhone: string;
  officeAddress: string;
  socialLinks: SocialLink[];
  stats: AgencyStat[];
  seoTitle: string;
  seoDescription: string;
  seoCanonical: string;
}

export interface ServiceDTO {
  id: string | number;
  slug: string;
  numberLabel: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  imageUrl: string;
  deliverables: string[];
  timeline: string;
  sortOrder: number;
}

export interface PortfolioProjectDTO {
  id: string | number;
  slug: string;
  title: string;
  clientName: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  challenge: string;
  solution: string;
  imageUrl: string;
  videoUrl: string;
  deliverables: string[];
  year: string;
  sortOrder: number;
}

export interface PricingPlanDTO {
  id: string | number;
  category: string;
  planName: string;
  priceLabel: string;
  duration: string;
  description: string;
  features: string[];
  isHighlighted: boolean;
  isSamplePrice: boolean;
  sortOrder: number;
}

export interface TestimonialDTO {
  id: string | number;
  clientName: string;
  company: string;
  role: string;
  avatarUrl: string;
  service: string;
  review: string;
  rating: number;
  createdAt?: string | null;
}

export interface ClientLogoDTO {
  id: string | number;
  name: string;
  logoUrl: string;
  websiteUrl: string;
  sortOrder: number;
}

export interface FaqDTO {
  id: string | number;
  category: string;
  question: string;
  answer: string;
  sortOrder: number;
}

export interface EnquiryDTO {
  id: string | number;
  fullName: string;
  email: string;
  phone: string;
  companyName: string;
  websiteUrl: string;
  services: string[];
  budget: string;
  timeline: string;
  description: string;
  status: string;
  createdAt?: string | null;
}

export interface MediaAssetDTO {
  id: string | number;
  title: string;
  assetType: string;
  category: string;
  fileUrl: string;
  description: string;
  isPublicAsset: boolean;
  createdAt?: string | null;
}

export interface BootstrapPayload {
  settings: SiteSettingsDTO;
  services: ServiceDTO[];
  projects: PortfolioProjectDTO[];
  pricing: PricingPlanDTO[];
  testimonials: TestimonialDTO[];
  clientLogos: ClientLogoDTO[];
  faqs: FaqDTO[];
  assets: MediaAssetDTO[];
}
