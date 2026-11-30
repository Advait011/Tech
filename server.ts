import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import multer from 'multer';
import dotenv from 'dotenv';
import { requireAdmin, requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  checkLoginRateLimit,
  claimFirstRunAdminPassword,
  clearLoginRateLimit,
  getAdminAuthStatus,
  issueAdminSessionToken,
  recordFailedLogin,
  verifyAdminCredentials,
} from './src/lib/admin-auth.ts';
import {
  createEnquiry,
  createMediaAsset,
  deleteClientLogo,
  deleteEnquiry,
  deleteFaq,
  deleteMediaAsset,
  deletePricingPlan,
  deleteProject,
  deleteService,
  deleteTestimonial,
  getBootstrapData,
  listAllMediaAssets,
  listEnquiries,
  updateEnquiryStatus,
  updateSiteSettings,
  upsertClientLogo,
  upsertFaq,
  upsertPricingPlan,
  upsertProject,
  upsertService,
  upsertTestimonial,
} from './src/db/repository.ts';

dotenv.config();

const PORT = 3000;
const app = express();
const ROOT_DIR = process.cwd();
const UPLOADS_DIR = process.env.VERCEL
  ? path.resolve('/tmp', 'uploads')
  : path.resolve(ROOT_DIR, 'uploads');

try {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
} catch (err) {
  console.warn('Could not initialize uploads directory:', err);
}

app.use(express.json({ limit: '2mb' }));

// Static serving of bundled showreel videos with byte-range streaming
const PUBLIC_MEDIA_DIR = path.resolve(ROOT_DIR, 'public', 'media');
app.use('/media', express.static(PUBLIC_MEDIA_DIR, { maxAge: '7d' }));

// Static serving of uploaded media with safe path confinement
app.get('/uploads/:filename', (req, res) => {
  const filename = path.basename(req.params.filename);
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
    return res.status(404).json({ error: 'File not found' });
  }
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return res.sendFile(resolved);
});

// Configure secure Multer storage for admin image/video uploads
const ALLOWED_MIME_EXT: Record<string, string> = {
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
    if (ALLOWED_MIME_EXT[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, WebP, GIF, MP4, and WebM files are allowed.'));
    }
  },
});

// ===================================================
// SEO ROUTES: robots.txt & sitemap.xml
// ===================================================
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

app.get('/sitemap.xml', async (req, res) => {
  try {
    const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const data = await getBootstrapData();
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
    const allPaths = [...staticPaths, ...dynamicPaths];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allPaths
      .map((p) => `  <url><loc>${baseUrl}${p}</loc><changefreq>weekly</changefreq></url>`)
      .join('\n')}\n</urlset>`;
    res.type('application/xml').send(xml);
  } catch (error) {
    console.error('sitemap error:', error);
    res.status(500).type('text/plain').send('Error generating sitemap');
  }
});

// ===================================================
// PUBLIC API ROUTES
// ===================================================
app.get(['/api', '/api/index', '/api/health'], (_req, res) => {
  res.json({
    ok: true,
    dbConfigured: Boolean(process.env.SQL_HOST),
    runtime: process.env.VERCEL ? 'vercel' : 'node',
  });
});

app.get('/api/bootstrap', async (_req, res) => {
  try {
    const data = await getBootstrapData();
    res.json(data);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Unable to fetch site content';
    res.status(500).json({ error: msg });
  }
});

app.post('/api/enquiries', async (req, res) => {
  try {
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
      ? selectedServices.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
      : [];

    if (serviceList.length === 0) {
      return res.status(400).json({ error: 'Please select at least one service.' });
    }

    const created = await createEnquiry({
      fullName,
      email,
      phone,
      companyName: typeof companyName === 'string' ? companyName : '',
      websiteUrl: typeof websiteUrl === 'string' ? websiteUrl : '',
      services: serviceList,
      budget: typeof budget === 'string' && budget.trim() ? budget : 'Not specified',
      timeline: typeof timeline === 'string' && timeline.trim() ? timeline : 'Flexible',
      description,
    });

    res.status(201).json({ enquiry: created });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to submit enquiry';
    res.status(500).json({ error: msg });
  }
});

// ===================================================
// AUTH & ADMIN API ROUTES
// ===================================================
app.get('/api/auth/status', async (_req, res) => {
  try {
    const status = await getAdminAuthStatus();
    res.json(status);
  } catch (error) {
    console.error('Auth status error:', error);
    res.status(500).json({ error: 'Unable to check authentication status.' });
  }
});

app.post('/api/auth/setup', async (req, res) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const result = await claimFirstRunAdminPassword(email, password);
    if (!result.ok) {
      return res.status(result.status).json({ error: result.error });
    }
    const token = issueAdminSessionToken(result.email);
    return res.status(201).json({
      token,
      user: {
        id: 0,
        uid: 'local-admin',
        email: result.email,
        role: 'admin',
      },
    });
  } catch (error) {
    console.error('Admin setup error:', error);
    return res.status(500).json({ error: 'Failed to complete admin setup.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const clientKey = req.ip || 'unknown';
  const rate = checkLoginRateLimit(clientKey);
  if (!rate.allowed) {
    return res.status(429).json({
      error: `Too many failed sign-in attempts. Please wait ${rate.retryAfterSec}s and try again.`,
    });
  }

  try {
    const email = typeof req.body?.email === 'string' ? req.body.email : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const result = await verifyAdminCredentials(email, password);
    if (!result.ok) {
      recordFailedLogin(clientKey);
      return res.status(result.status).json({ error: result.error });
    }
    clearLoginRateLimit(clientKey);
    const token = issueAdminSessionToken(result.email);
    return res.json({
      token,
      user: {
        id: 0,
        uid: 'local-admin',
        email: result.email,
        role: 'admin',
      },
    });
  } catch (error) {
    console.error('Admin login error:', error);
    return res.status(500).json({ error: 'Failed to verify credentials.' });
  }
});

app.get('/api/auth/me', requireAuth, (req: AuthRequest, res) => {
  res.json({
    user: req.dbUser,
  });
});

app.put('/api/admin/settings', requireAdmin, async (req, res) => {
  try {
    const updated = await updateSiteSettings(req.body || {});
    res.json({ settings: updated });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to save settings';
    res.status(500).json({ error: msg });
  }
});

app.get('/api/admin/enquiries', requireAdmin, async (_req, res) => {
  try {
    const rows = await listEnquiries();
    res.json({ enquiries: rows });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to fetch enquiries';
    res.status(500).json({ error: msg });
  }
});

app.patch('/api/admin/enquiries/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const status = String(req.body?.status || '');
    if (!Number.isInteger(id) || !['new', 'in_review', 'contacted', 'archived'].includes(status)) {
      return res.status(400).json({ error: 'Invalid enquiry ID or status' });
    }
    const updated = await updateEnquiryStatus(id, status);
    if (!updated) return res.status(404).json({ error: 'Enquiry not found' });
    res.json({ enquiry: updated });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to update enquiry';
    res.status(500).json({ error: msg });
  }
});

app.delete('/api/admin/enquiries/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
    await deleteEnquiry(id);
    res.json({ ok: true });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to delete enquiry';
    res.status(500).json({ error: msg });
  }
});

// Services admin CRUD
app.post('/api/admin/services', requireAdmin, async (req, res) => {
  try {
    const saved = await upsertService(null, req.body);
    res.status(201).json({ service: saved });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to create service';
    res.status(500).json({ error: msg });
  }
});

app.put('/api/admin/services/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
    const saved = await upsertService(id, req.body);
    res.json({ service: saved });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to update service';
    res.status(500).json({ error: msg });
  }
});

app.delete('/api/admin/services/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
    await deleteService(id);
    res.json({ ok: true });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to delete service';
    res.status(500).json({ error: msg });
  }
});

// Portfolio admin CRUD
app.post('/api/admin/projects', requireAdmin, async (req, res) => {
  try {
    const saved = await upsertProject(null, req.body);
    res.status(201).json({ project: saved });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to create project';
    res.status(500).json({ error: msg });
  }
});

app.put('/api/admin/projects/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
    const saved = await upsertProject(id, req.body);
    res.json({ project: saved });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to update project';
    res.status(500).json({ error: msg });
  }
});

app.delete('/api/admin/projects/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
    await deleteProject(id);
    res.json({ ok: true });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to delete project';
    res.status(500).json({ error: msg });
  }
});

// Pricing admin CRUD
app.post('/api/admin/pricing', requireAdmin, async (req, res) => {
  try {
    const saved = await upsertPricingPlan(null, req.body);
    res.status(201).json({ plan: saved });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to create pricing plan';
    res.status(500).json({ error: msg });
  }
});

app.put('/api/admin/pricing/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
    const saved = await upsertPricingPlan(id, req.body);
    res.json({ plan: saved });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to update pricing plan';
    res.status(500).json({ error: msg });
  }
});

app.delete('/api/admin/pricing/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
    await deletePricingPlan(id);
    res.json({ ok: true });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to delete pricing plan';
    res.status(500).json({ error: msg });
  }
});

// Testimonials admin CRUD
app.post('/api/admin/testimonials', requireAdmin, async (req, res) => {
  try {
    const saved = await upsertTestimonial(null, req.body);
    res.status(201).json({ testimonial: saved });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to create testimonial';
    res.status(500).json({ error: msg });
  }
});

app.put('/api/admin/testimonials/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
    const saved = await upsertTestimonial(id, req.body);
    res.json({ testimonial: saved });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to update testimonial';
    res.status(500).json({ error: msg });
  }
});

app.delete('/api/admin/testimonials/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
    await deleteTestimonial(id);
    res.json({ ok: true });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to delete testimonial';
    res.status(500).json({ error: msg });
  }
});

// Client Logos admin CRUD
app.post('/api/admin/logos', requireAdmin, async (req, res) => {
  try {
    const saved = await upsertClientLogo(null, req.body);
    res.status(201).json({ logo: saved });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to create logo';
    res.status(500).json({ error: msg });
  }
});

app.put('/api/admin/logos/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
    const saved = await upsertClientLogo(id, req.body);
    res.json({ logo: saved });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to update logo';
    res.status(500).json({ error: msg });
  }
});

app.delete('/api/admin/logos/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
    await deleteClientLogo(id);
    res.json({ ok: true });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to delete logo';
    res.status(500).json({ error: msg });
  }
});

// FAQs admin CRUD
app.post('/api/admin/faqs', requireAdmin, async (req, res) => {
  try {
    const saved = await upsertFaq(null, req.body);
    res.status(201).json({ faq: saved });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to create FAQ';
    res.status(500).json({ error: msg });
  }
});

app.put('/api/admin/faqs/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
    const saved = await upsertFaq(id, req.body);
    res.json({ faq: saved });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to update FAQ';
    res.status(500).json({ error: msg });
  }
});

app.delete('/api/admin/faqs/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
    await deleteFaq(id);
    res.json({ ok: true });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to delete FAQ';
    res.status(500).json({ error: msg });
  }
});

// Media Assets & File Uploads
app.get('/api/admin/assets', requireAdmin, async (_req, res) => {
  try {
    const assets = await listAllMediaAssets();
    res.json({ assets });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to list assets';
    res.status(500).json({ error: msg });
  }
});

app.post('/api/admin/upload', requireAdmin, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    const fileUrl = `/uploads/${req.file.filename}`;
    const isVideo = req.file.mimetype.startsWith('video/');
    const title = String(req.body?.title || req.file.originalname || 'Uploaded Media').slice(0, 120);
    const category = String(req.body?.category || 'Uploads').slice(0, 60);
    const description = String(req.body?.description || '').slice(0, 400);
    const isPublicAsset = req.body?.isPublicAsset === 'true' || req.body?.isPublicAsset === true;

    const asset = await createMediaAsset({
      title,
      assetType: isVideo ? 'video' : 'image',
      category,
      fileUrl,
      description,
      isPublicAsset,
    });

    res.status(201).json({ fileUrl, asset });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Upload failed';
    res.status(500).json({ error: msg });
  }
});

app.delete('/api/admin/assets/:id', requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid ID' });
    await deleteMediaAsset(id);
    res.json({ ok: true });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to delete asset';
    res.status(500).json({ error: msg });
  }
});

// Global JSON error handler so unhandled route/upload errors return clean JSON
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled API error:', err);
  const msg = err instanceof Error ? err.message : 'Internal server error';
  if (!res.headersSent) {
    res.status(500).json({ error: msg });
  }
});

// ===================================================
// VITE DEV MIDDLEWARE / PRODUCTION STATIC SPA SERVING
// ===================================================
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vitePkg = ['vi', 'te'].join('');
    const { createServer: createViteServer } = await import(/* @vite-ignore */ vitePkg);
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SALAR TECH MEDIA server listening on port ${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer();
}

export default app;
