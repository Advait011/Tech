import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  role: text('role').notNull().default('viewer'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const siteSettings = pgTable('site_settings', {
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

export const services = pgTable('services', {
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

export const portfolioProjects = pgTable('portfolio_projects', {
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

export const pricingPlans = pgTable('pricing_plans', {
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

export const testimonials = pgTable('testimonials', {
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

export const clientLogos = pgTable('client_logos', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  logoUrl: text('logo_url').notNull().default(''),
  websiteUrl: text('website_url').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const faqs = pgTable('faqs', {
  id: serial('id').primaryKey(),
  category: text('category').notNull(),
  question: text('question').notNull(),
  answer: text('answer').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const enquiries = pgTable('enquiries', {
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

export const mediaAssets = pgTable('media_assets', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  assetType: text('asset_type').notNull(),
  category: text('category').notNull(),
  fileUrl: text('file_url').notNull(),
  description: text('description').notNull().default(''),
  isPublicAsset: boolean('is_public_asset').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow(),
});
