import { useState, useEffect, useCallback, type ChangeEvent, type FormEvent } from 'react';
import {
  LogOut,
  Save,
  Trash2,
  Plus,
  Upload,
  Check,
  Loader2,
  Shield,
  ArrowLeft,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCms } from '../context/CmsContext';
import { useRouter } from '../hooks/useRouter';
import { usePageSeo } from '../hooks/usePageSeo';
import type {
  AgencyStat,
  EnquiryDTO,
  MediaAssetDTO,
  SocialLink,
} from '../types/cms';

type AdminTab =
  | 'overview'
  | 'hero'
  | 'services'
  | 'portfolio'
  | 'pricing'
  | 'testimonials'
  | 'logos'
  | 'faqs'
  | 'enquiries'
  | 'assets'
  | 'contact';

const TABS: { id: AdminTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'hero', label: 'Homepage & Hero' },
  { id: 'services', label: 'Services' },
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'testimonials', label: 'Testimonials' },
  { id: 'logos', label: 'Client Logos' },
  { id: 'faqs', label: 'FAQs' },
  { id: 'enquiries', label: 'Enquiries' },
  { id: 'assets', label: 'Media & Assets' },
  { id: 'contact', label: 'Contact & SEO' },
];

export function AdminPage() {
  usePageSeo({
    title: 'Admin Dashboard — SALAR TECH MEDIA',
    description: 'Protected CMS dashboard for managing SALAR TECH MEDIA content and enquiries.',
  });

  const {
    dbUser,
    loading: authLoading,
    needsSetup,
    adminEmailHint,
    error: authError,
    signInWithCredentials,
    setupAdminPassword,
    logout,
    getToken,
  } = useAuth();
  const { data, refresh } = useCms();
  const { navigate } = useRouter();

  const [loginEmail, setLoginEmail] = useState(adminEmailHint || 'salartechmedia@gmail.com');
  const [loginPassword, setLoginPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formValidationError, setFormValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (adminEmailHint) {
      setLoginEmail(adminEmailHint);
    }
  }, [adminEmailHint]);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [notice, setNotice] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [enquiries, setEnquiries] = useState<EnquiryDTO[]>([]);
  const [allAssets, setAllAssets] = useState<MediaAssetDTO[]>([]);

  // Settings form state
  const [brandName, setBrandName] = useState(data.settings.brandName);
  const [logoImageUrl, setLogoImageUrl] = useState(data.settings.logoImageUrl);
  const [heroHeadline, setHeroHeadline] = useState(data.settings.heroHeadline);
  const [heroSubheadline, setHeroSubheadline] = useState(data.settings.heroSubheadline);
  const [heroCtaText, setHeroCtaText] = useState(data.settings.heroCtaText);
  const [heroVideoUrl, setHeroVideoUrl] = useState(data.settings.heroVideoUrl);
  const [heroFallbackImage, setHeroFallbackImage] = useState(data.settings.heroFallbackImage);
  const [stats, setStats] = useState<AgencyStat[]>(data.settings.stats);

  const [whatsappNumber, setWhatsappNumber] = useState(data.settings.whatsappNumber);
  const [whatsappPrefill, setWhatsappPrefill] = useState(data.settings.whatsappPrefill);
  const [contactEmail, setContactEmail] = useState(data.settings.contactEmail);
  const [contactPhone, setContactPhone] = useState(data.settings.contactPhone);
  const [officeAddress, setOfficeAddress] = useState(data.settings.officeAddress);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(data.settings.socialLinks);
  const [seoTitle, setSeoTitle] = useState(data.settings.seoTitle);
  const [seoDescription, setSeoDescription] = useState(data.settings.seoDescription);
  const [seoCanonical, setSeoCanonical] = useState(data.settings.seoCanonical);

  // Quick-add form states
  const [newProject, setNewProject] = useState({
    title: '',
    slug: '',
    clientName: '',
    category: 'Website Design',
    shortDescription: '',
    fullDescription: '',
    challenge: '',
    solution: '',
    imageUrl: '/src/assets/images/salar_work_web_1795363243572.jpg',
    videoUrl: '',
    deliverablesText: 'Creative Direction, Web Design, Engineering',
    year: String(new Date().getFullYear()),
  });

  const [newService, setNewService] = useState({
    numberLabel: '07',
    slug: '',
    title: '',
    shortDescription: '',
    fullDescription: '',
    imageUrl: '/src/assets/images/salar_work_web_1795363243572.jpg',
    deliverablesText: 'Discovery, UI Design, Engineering',
    timeline: '2–4 Weeks',
  });

  const [newPlan, setNewPlan] = useState({
    category: 'Website Development',
    planName: '',
    priceLabel: '',
    duration: '2–4 Weeks',
    description: '',
    featuresText: 'Custom Responsive UI, SEO Optimization, CMS Access',
    isHighlighted: false,
    isSamplePrice: false,
  });

  const [newTestimonial, setNewTestimonial] = useState({
    clientName: '',
    company: '',
    role: '',
    service: 'Website Design & Development',
    review: '',
    rating: 5,
    avatarUrl: '',
  });

  const [newLogo, setNewLogo] = useState({
    name: '',
    logoUrl: '',
    websiteUrl: '',
  });

  const [newFaq, setNewFaq] = useState({
    category: 'Website Development',
    question: '',
    answer: '',
  });

  const [uploadMeta, setUploadMeta] = useState({
    title: '',
    category: 'Brand Guidelines',
    description: '',
    isPublicAsset: true,
  });

  useEffect(() => {
    setBrandName(data.settings.brandName);
    setLogoImageUrl(data.settings.logoImageUrl);
    setHeroHeadline(data.settings.heroHeadline);
    setHeroSubheadline(data.settings.heroSubheadline);
    setHeroCtaText(data.settings.heroCtaText);
    setHeroVideoUrl(data.settings.heroVideoUrl);
    setHeroFallbackImage(data.settings.heroFallbackImage);
    setStats(data.settings.stats);
    setWhatsappNumber(data.settings.whatsappNumber);
    setWhatsappPrefill(data.settings.whatsappPrefill);
    setContactEmail(data.settings.contactEmail);
    setContactPhone(data.settings.contactPhone);
    setOfficeAddress(data.settings.officeAddress);
    setSocialLinks(data.settings.socialLinks);
    setSeoTitle(data.settings.seoTitle);
    setSeoDescription(data.settings.seoDescription);
    setSeoCanonical(data.settings.seoCanonical);
  }, [data.settings]);

  const flashNotice = (msg: string) => {
    setErrMsg(null);
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 3200);
  };

  const authFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const token = await getToken();
      if (!token) throw new Error('Authentication required');
      const headers = new Headers(options.headers);
      headers.set('Authorization', `Bearer ${token}`);
      if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      const res = await fetch(url, { ...options, headers });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Request failed');
      return json;
    },
    [getToken]
  );

  const loadAdminPrivateData = useCallback(async () => {
    if (!dbUser || dbUser.role !== 'admin') return;
    try {
      const [enqRes, assetRes] = await Promise.all([
        authFetch('/api/admin/enquiries'),
        authFetch('/api/admin/assets'),
      ]);
      setEnquiries(enqRes.enquiries || []);
      setAllAssets(assetRes.assets || []);
    } catch (err) {
      console.error('Admin private fetch error:', err);
    }
  }, [authFetch, dbUser]);

  useEffect(() => {
    loadAdminPrivateData();
  }, [loadAdminPrivateData]);

  const handleFileUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    onUploaded: (url: string) => void,
    options?: { isPublicAsset?: boolean; title?: string; category?: string; description?: string }
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSaving(true);
    setErrMsg(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', options?.title || file.name);
      formData.append('category', options?.category || 'Uploads');
      formData.append('description', options?.description || '');
      formData.append('isPublicAsset', String(Boolean(options?.isPublicAsset)));

      const res = await authFetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      onUploaded(res.fileUrl);
      await loadAdminPrivateData();
      await refresh();
      flashNotice('Media uploaded successfully.');
    } catch (err: unknown) {
      setErrMsg(err instanceof Error ? err.message : 'File upload failed.');
    } finally {
      setSaving(false);
      e.target.value = '';
    }
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    setErrMsg(null);
    try {
      await authFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          brandName,
          logoImageUrl,
          heroHeadline,
          heroSubheadline,
          heroCtaText,
          heroVideoUrl,
          heroFallbackImage,
          stats,
          whatsappNumber,
          whatsappPrefill,
          contactEmail,
          contactPhone,
          officeAddress,
          socialLinks,
          seoTitle,
          seoDescription,
          seoCanonical,
        }),
      });
      await refresh();
      flashNotice('Site settings saved to PostgreSQL.');
    } catch (err: unknown) {
      setErrMsg(err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  // Auth Gate
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#080808] flex items-center justify-center px-6">
        <div className="flex items-center gap-3 text-sm text-[#A0A0A0]">
          <Loader2 className="w-5 h-5 animate-spin text-[#A5FF00]" />
          <span>Verifying session...</span>
        </div>
      </div>
    );
  }

  if (!dbUser) {
    const handleAuthSubmit = async (e: FormEvent) => {
      e.preventDefault();
      setFormValidationError(null);

      if (needsSetup) {
        if (loginPassword.length < 8) {
          setFormValidationError('Password must be at least 8 characters long.');
          return;
        }
        if (loginPassword !== confirmPassword) {
          setFormValidationError('Passwords do not match.');
          return;
        }
        await setupAdminPassword(loginEmail, loginPassword);
      } else {
        if (!loginEmail.trim() || !loginPassword) {
          setFormValidationError('Please enter your login ID and password.');
          return;
        }
        await signInWithCredentials(loginEmail, loginPassword);
      }
      setLoginPassword('');
      setConfirmPassword('');
    };

    const displayError = formValidationError || authError;

    return (
      <div className="min-h-screen bg-[#080808] flex items-center justify-center px-6 pt-28 pb-16">
        <div className="w-full max-w-md rounded-2xl bg-[#101010] border border-white/10 p-8 sm:p-10">
          <div className="text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#A5FF00]/15 border border-[#A5FF00]/40 text-[#A5FF00] flex items-center justify-center mx-auto mb-6">
              <Shield className="w-6 h-6" />
            </div>
            <h1 className="font-display text-2xl font-bold text-white">
              {needsSetup ? 'Set Admin Password' : 'SALAR TECH MEDIA Admin'}
            </h1>
            <p className="mt-3 text-sm text-[#A0A0A0] leading-relaxed">
              {needsSetup
                ? 'First-time setup: set the password for your authorized admin login ID to lock and access the CMS.'
                : 'Sign in with your authorized login ID and password to manage studio content and enquiries.'}
            </p>
          </div>

          {displayError && (
            <p className="mt-5 text-xs text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-center">
              {displayError}
            </p>
          )}

          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-white mb-1.5">
                Login ID
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="username"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="salartechmedia@gmail.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#080808] border border-white/15 focus:border-[#A5FF00] text-sm text-white placeholder:text-[#666666] outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-white mb-1.5">
                {needsSetup ? 'Create Password' : 'Password'}
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete={needsSetup ? 'new-password' : 'current-password'}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-3.5 py-2.5 pr-11 rounded-xl bg-[#080808] border border-white/15 focus:border-[#A5FF00] text-sm text-white placeholder:text-[#666666] outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A0A0A0] hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {needsSetup && (
              <div>
                <label
                  htmlFor="admin-password-confirm"
                  className="block text-xs font-semibold text-white mb-1.5"
                >
                  Confirm Password
                </label>
                <input
                  id="admin-password-confirm"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#080808] border border-white/15 focus:border-[#A5FF00] text-sm text-white placeholder:text-[#666666] outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="mt-2 w-full py-3.5 px-6 rounded-full bg-[#A5FF00] text-[#111111] font-display text-xs font-extrabold tracking-[0.06em] hover:scale-[1.01] transition-transform cursor-pointer disabled:opacity-60"
            >
              {needsSetup ? 'SET PASSWORD & ENTER' : 'SIGN IN'}
            </button>
          </form>

          <div className="mt-5 text-center">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 text-xs text-[#A0A0A0] hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Website</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (dbUser.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#080808] flex items-center justify-center px-6 pt-28">
        <div className="w-full max-w-md rounded-2xl bg-[#101010] border border-white/10 p-8 text-center">
          <h1 className="font-display text-xl font-bold text-white">Access Restricted</h1>
          <p className="mt-3 text-sm text-[#A0A0A0]">
            Signed in as <span className="text-white">{dbUser.email}</span>. Admin privileges are required to modify studio content.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={logout}
              className="px-5 py-2.5 rounded-full bg-white text-[#111111] text-xs font-bold cursor-pointer"
            >
              Sign Out
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-5 py-2.5 rounded-full border border-white/15 text-xs font-semibold text-white cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-xl bg-[#080808] border border-white/15 focus:border-[#A5FF00] text-sm text-white placeholder:text-[#666666] outline-none';

  return (
    <div className="min-h-screen bg-[#080808] pt-32 pb-20">
      <div className="max-w-[1280px] mx-auto px-6 sm:px-8">
        {/* Top Admin Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-white/10">
          <div>
            <p className="text-xs font-mono text-[#A5FF00] mb-1">
              Protected CMS · {dbUser.email}
            </p>
            <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-white">
              Admin Dashboard
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-4 py-2.5 rounded-full border border-white/15 text-xs font-semibold text-white hover:border-[#A5FF00] transition-colors cursor-pointer"
            >
              View Live Site
            </button>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Status Toast */}
        {(notice || errMsg) && (
          <div
            role="status"
            className={`mt-6 px-4 py-3 rounded-xl text-sm flex items-center gap-2.5 border ${
              errMsg
                ? 'bg-red-500/10 border-red-500/40 text-red-200'
                : 'bg-[#A5FF00]/10 border-[#A5FF00]/40 text-[#A5FF00]'
            }`}
          >
            {!errMsg && <Check className="w-4 h-4 shrink-0" />}
            <span>{errMsg || notice}</span>
          </div>
        )}

        {/* Layout: Sidebar Tabs + Workspace */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <aside className="lg:col-span-3 rounded-2xl bg-[#0F0F0F] border border-white/10 p-3 flex lg:flex-col gap-1 overflow-x-auto">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2.5 rounded-xl text-left text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer flex items-center justify-between ${
                    active
                      ? 'bg-[#A5FF00] text-[#111111]'
                      : 'text-[#A0A0A0] hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.id === 'enquiries' && enquiries.length > 0 && (
                    <span
                      className={`font-mono text-[11px] tabular-nums ml-2 ${
                        active ? 'text-[#111111]' : 'text-[#A5FF00]'
                      }`}
                    >
                      {enquiries.length}
                    </span>
                  )}
                </button>
              );
            })}
          </aside>

          <div className="lg:col-span-9 rounded-2xl bg-[#0F0F0F] border border-white/10 p-6 sm:p-8">
            {/* 1. OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <h2 className="font-display text-2xl font-bold text-white">Studio Overview</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { label: 'Project Enquiries', val: enquiries.length, tab: 'enquiries' as AdminTab },
                    { label: 'Services', val: data.services.length, tab: 'services' as AdminTab },
                    { label: 'Portfolio Projects', val: data.projects.length, tab: 'portfolio' as AdminTab },
                    { label: 'Pricing Plans', val: data.pricing.length, tab: 'pricing' as AdminTab },
                    { label: 'Client Reviews', val: data.testimonials.length, tab: 'testimonials' as AdminTab },
                    { label: 'Client Logos', val: data.clientLogos.length, tab: 'logos' as AdminTab },
                    { label: 'FAQs', val: data.faqs.length, tab: 'faqs' as AdminTab },
                    { label: 'Media Assets', val: allAssets.length, tab: 'assets' as AdminTab },
                  ].map((card) => (
                    <button
                      key={card.label}
                      type="button"
                      onClick={() => setActiveTab(card.tab)}
                      className="text-left rounded-xl bg-[#080808] border border-white/10 hover:border-[#A5FF00]/50 p-5 transition-colors cursor-pointer"
                    >
                      <p className="font-mono text-2xl font-medium text-[#A5FF00] tabular-nums">
                        {card.val}
                      </p>
                      <p className="mt-1.5 text-xs text-[#A0A0A0]">{card.label}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 2. HOMEPAGE, HERO, VIDEO, LOGO & STATS */}
            {activeTab === 'hero' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-2xl font-bold text-white">
                    Homepage, Hero &amp; Global Stats
                  </h2>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveSettings}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#A5FF00] text-[#111111] text-xs font-extrabold cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-white mb-1.5">Brand Name</label>
                    <input
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-white mb-1.5">
                      Custom Logo Image URL (leave empty for neon mark)
                    </label>
                    <div className="flex gap-2">
                      <input
                        value={logoImageUrl}
                        onChange={(e) => setLogoImageUrl(e.target.value)}
                        placeholder="/uploads/..."
                        className={inputCls}
                      />
                      <label className="inline-flex items-center px-3.5 rounded-xl border border-white/15 hover:border-[#A5FF00] text-xs text-white cursor-pointer shrink-0">
                        <Upload className="w-4 h-4" />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(e, (url) => setLogoImageUrl(url), {
                              title: 'Brand Logo',
                              category: 'Brand',
                            })
                          }
                        />
                      </label>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white mb-1.5">
                    Hero Headline (use Enter for line break)
                  </label>
                  <textarea
                    rows={2}
                    value={heroHeadline}
                    onChange={(e) => setHeroHeadline(e.target.value)}
                    className={inputCls}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-white mb-1.5">
                      Hero Supporting Text
                    </label>
                    <input
                      value={heroSubheadline}
                      onChange={(e) => setHeroSubheadline(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-white mb-1.5">
                      Hero CTA Button Label
                    </label>
                    <input
                      value={heroCtaText}
                      onChange={(e) => setHeroCtaText(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold text-white mb-1.5">
                      Hero Background Video URL (.mp4 / .webm)
                    </label>
                    <div className="flex gap-2">
                      <input
                        value={heroVideoUrl}
                        onChange={(e) => setHeroVideoUrl(e.target.value)}
                        placeholder="Upload MP4/WebM or paste HTTPS URL"
                        className={inputCls}
                      />
                      <label className="inline-flex items-center px-3.5 rounded-xl border border-white/15 hover:border-[#A5FF00] text-xs text-white cursor-pointer shrink-0">
                        <Upload className="w-4 h-4" />
                        <input
                          type="file"
                          accept="video/mp4,video/webm"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(e, (url) => setHeroVideoUrl(url), {
                              title: 'Hero Background Video',
                              category: 'Hero',
                            })
                          }
                        />
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-white mb-1.5">
                      Hero Fallback Image URL
                    </label>
                    <div className="flex gap-2">
                      <input
                        value={heroFallbackImage}
                        onChange={(e) => setHeroFallbackImage(e.target.value)}
                        className={inputCls}
                      />
                      <label className="inline-flex items-center px-3.5 rounded-xl border border-white/15 hover:border-[#A5FF00] text-xs text-white cursor-pointer shrink-0">
                        <Upload className="w-4 h-4" />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(e, (url) => setHeroFallbackImage(url), {
                              title: 'Hero Fallback Image',
                              category: 'Hero',
                            })
                          }
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Founder Portrait Upload */}
                <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-[#A5FF00] uppercase tracking-wider">
                      Founder Section Portrait
                    </p>
                    <p className="mt-1 text-xs text-[#A0A0A0]">
                      Upload a custom portrait image to display immediately in the Meet The Founder section on the Home &amp; About pages.
                    </p>
                  </div>
                  <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-white/15 hover:border-[#A5FF00] text-xs font-semibold text-white cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5 text-[#A5FF00]" />
                    <span>Upload Founder Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFileUpload(
                          e,
                          async () => {
                            await refresh();
                            flashNotice('Founder portrait updated.');
                          },
                          {
                            title: 'Founder Portrait',
                            category: 'Founder',
                            description: 'Founder headshot displayed in Meet The Founder section',
                            isPublicAsset: true,
                          }
                        )
                      }
                    />
                  </label>
                </div>

                {/* Configurable Global Reach Stats */}
                <div className="pt-4 border-t border-white/10">
                  <p className="text-xs font-semibold text-[#A5FF00] uppercase tracking-wider mb-4">
                    Global Reach Statistics (Verified Figures)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {stats.map((st, idx) => (
                      <div
                        key={st.id || idx}
                        className="rounded-xl bg-[#080808] border border-white/10 p-4 space-y-2.5"
                      >
                        <input
                          value={st.value}
                          onChange={(e) =>
                            setStats((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, value: e.target.value } : item
                              )
                            )
                          }
                          placeholder="Metric Value (e.g. 12+)"
                          className={inputCls}
                        />
                        <input
                          value={st.label}
                          onChange={(e) =>
                            setStats((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, label: e.target.value } : item
                              )
                            )
                          }
                          placeholder="Label"
                          className={inputCls}
                        />
                        <input
                          value={st.note}
                          onChange={(e) =>
                            setStats((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, note: e.target.value } : item
                              )
                            )
                          }
                          placeholder="Context Note"
                          className={inputCls}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 3. SERVICES MANAGER */}
            {activeTab === 'services' && (
              <div className="space-y-8">
                <h2 className="font-display text-2xl font-bold text-white">Manage Services</h2>

                <div className="space-y-3">
                  {data.services.map((srv) => (
                    <div
                      key={srv.id}
                      className="rounded-xl bg-[#080808] border border-white/10 p-4 flex items-center justify-between gap-4"
                    >
                      <div>
                        <p className="font-display text-sm font-bold text-white">
                          <span className="font-mono text-[#A5FF00] mr-2">{srv.numberLabel}.</span>
                          {srv.title}
                        </p>
                        <p className="text-xs text-[#A0A0A0] mt-1">{srv.timeline} · /{srv.slug}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await authFetch(`/api/admin/services/${srv.id}`, { method: 'DELETE' });
                          await refresh();
                          flashNotice('Service removed.');
                        }}
                        aria-label={`Delete ${srv.title}`}
                        className="p-2 rounded-lg text-[#A0A0A0] hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="pt-6 border-t border-white/10 space-y-4">
                  <p className="text-xs font-semibold text-[#A5FF00] uppercase">Add New Service</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <input
                      placeholder="Number (e.g. 07)"
                      value={newService.numberLabel}
                      onChange={(e) => setNewService((p) => ({ ...p, numberLabel: e.target.value }))}
                      className={inputCls}
                    />
                    <input
                      placeholder="Service Title"
                      value={newService.title}
                      onChange={(e) => setNewService((p) => ({ ...p, title: e.target.value }))}
                      className={inputCls}
                    />
                    <input
                      placeholder="Timeline (e.g. 2–4 Weeks)"
                      value={newService.timeline}
                      onChange={(e) => setNewService((p) => ({ ...p, timeline: e.target.value }))}
                      className={inputCls}
                    />
                  </div>
                  <input
                    placeholder="Short Description"
                    value={newService.shortDescription}
                    onChange={(e) => setNewService((p) => ({ ...p, shortDescription: e.target.value }))}
                    className={inputCls}
                  />
                  <textarea
                    rows={3}
                    placeholder="Full Description"
                    value={newService.fullDescription}
                    onChange={(e) => setNewService((p) => ({ ...p, fullDescription: e.target.value }))}
                    className={inputCls}
                  />
                  <input
                    placeholder="Deliverables (comma separated)"
                    value={newService.deliverablesText}
                    onChange={(e) => setNewService((p) => ({ ...p, deliverablesText: e.target.value }))}
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!newService.title.trim()) return;
                      await authFetch('/api/admin/services', {
                        method: 'POST',
                        body: JSON.stringify({
                          ...newService,
                          slug: newService.slug || newService.title.toLowerCase().replace(/\s+/g, '-'),
                          deliverables: newService.deliverablesText
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                          sortOrder: data.services.length + 1,
                        }),
                      });
                      setNewService({
                        numberLabel: String(data.services.length + 2).padStart(2, '0'),
                        slug: '',
                        title: '',
                        shortDescription: '',
                        fullDescription: '',
                        imageUrl: '/src/assets/images/salar_work_web_1795363243572.jpg',
                        deliverablesText: '',
                        timeline: '2–4 Weeks',
                      });
                      await refresh();
                      flashNotice('Service added.');
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#A5FF00] text-[#111111] text-xs font-extrabold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Service</span>
                  </button>
                </div>
              </div>
            )}

            {/* 4. PORTFOLIO MANAGER */}
            {activeTab === 'portfolio' && (
              <div className="space-y-8">
                <h2 className="font-display text-2xl font-bold text-white">Manage Portfolio</h2>

                <div className="space-y-3">
                  {data.projects.map((proj) => (
                    <div
                      key={proj.id}
                      className="rounded-xl bg-[#080808] border border-white/10 p-4 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4">
                        <img
                          src={proj.imageUrl}
                          alt={proj.title}
                          referrerPolicy="no-referrer"
                          className="w-16 h-12 rounded-lg object-cover border border-white/10"
                        />
                        <div>
                          <p className="font-display text-sm font-bold text-white">{proj.title}</p>
                          <p className="text-xs text-[#A0A0A0]">
                            {proj.clientName} · {proj.category} · {proj.year}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await authFetch(`/api/admin/projects/${proj.id}`, { method: 'DELETE' });
                          await refresh();
                          flashNotice('Project removed.');
                        }}
                        aria-label={`Delete ${proj.title}`}
                        className="p-2 rounded-lg text-[#A0A0A0] hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="pt-6 border-t border-white/10 space-y-4">
                  <p className="text-xs font-semibold text-[#A5FF00] uppercase">Add Portfolio Project</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      placeholder="Project Title"
                      value={newProject.title}
                      onChange={(e) => setNewProject((p) => ({ ...p, title: e.target.value }))}
                      className={inputCls}
                    />
                    <input
                      placeholder="Client Name"
                      value={newProject.clientName}
                      onChange={(e) => setNewProject((p) => ({ ...p, clientName: e.target.value }))}
                      className={inputCls}
                    />
                    <select
                      value={newProject.category}
                      onChange={(e) => setNewProject((p) => ({ ...p, category: e.target.value }))}
                      className={inputCls}
                    >
                      {[
                        'Website Design',
                        'Branding',
                        'Social Media',
                        'Digital Marketing',
                        'Creative Campaigns',
                        'App Development',
                      ].map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <input
                      placeholder="Year (e.g. 2026)"
                      value={newProject.year}
                      onChange={(e) => setNewProject((p) => ({ ...p, year: e.target.value }))}
                      className={inputCls}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex gap-2">
                      <input
                        placeholder="Project Image URL"
                        value={newProject.imageUrl}
                        onChange={(e) => setNewProject((p) => ({ ...p, imageUrl: e.target.value }))}
                        className={inputCls}
                      />
                      <label className="inline-flex items-center px-3.5 rounded-xl border border-white/15 hover:border-[#A5FF00] text-xs text-white cursor-pointer shrink-0">
                        <Upload className="w-4 h-4" />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(
                              e,
                              (url) => setNewProject((p) => ({ ...p, imageUrl: url })),
                              { title: newProject.title || 'Project Image', category: 'Portfolio' }
                            )
                          }
                        />
                      </label>
                    </div>
                    <div className="flex gap-2">
                      <input
                        placeholder="Optional Preview Video URL"
                        value={newProject.videoUrl}
                        onChange={(e) => setNewProject((p) => ({ ...p, videoUrl: e.target.value }))}
                        className={inputCls}
                      />
                      <label className="inline-flex items-center px-3.5 rounded-xl border border-white/15 hover:border-[#A5FF00] text-xs text-white cursor-pointer shrink-0">
                        <Upload className="w-4 h-4" />
                        <input
                          type="file"
                          accept="video/mp4,video/webm"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(
                              e,
                              (url) => setNewProject((p) => ({ ...p, videoUrl: url })),
                              { title: newProject.title || 'Project Video', category: 'Portfolio' }
                            )
                          }
                        />
                      </label>
                    </div>
                  </div>
                  <input
                    placeholder="Short Description"
                    value={newProject.shortDescription}
                    onChange={(e) => setNewProject((p) => ({ ...p, shortDescription: e.target.value }))}
                    className={inputCls}
                  />
                  <textarea
                    rows={2}
                    placeholder="Full Project Overview"
                    value={newProject.fullDescription}
                    onChange={(e) => setNewProject((p) => ({ ...p, fullDescription: e.target.value }))}
                    className={inputCls}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <textarea
                      rows={2}
                      placeholder="The Challenge"
                      value={newProject.challenge}
                      onChange={(e) => setNewProject((p) => ({ ...p, challenge: e.target.value }))}
                      className={inputCls}
                    />
                    <textarea
                      rows={2}
                      placeholder="The Solution"
                      value={newProject.solution}
                      onChange={(e) => setNewProject((p) => ({ ...p, solution: e.target.value }))}
                      className={inputCls}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!newProject.title.trim()) return;
                      await authFetch('/api/admin/projects', {
                        method: 'POST',
                        body: JSON.stringify({
                          ...newProject,
                          slug: newProject.slug || newProject.title.toLowerCase().replace(/\s+/g, '-'),
                          deliverables: newProject.deliverablesText
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                          sortOrder: data.projects.length + 1,
                        }),
                      });
                      setNewProject({
                        title: '',
                        slug: '',
                        clientName: '',
                        category: 'Website Design',
                        shortDescription: '',
                        fullDescription: '',
                        challenge: '',
                        solution: '',
                        imageUrl: '/src/assets/images/salar_work_web_1795363243572.jpg',
                        videoUrl: '',
                        deliverablesText: 'Creative Direction, Web Design',
                        year: String(new Date().getFullYear()),
                      });
                      await refresh();
                      flashNotice('Project added to portfolio.');
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#A5FF00] text-[#111111] text-xs font-extrabold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Project</span>
                  </button>
                </div>
              </div>
            )}

            {/* 5. PRICING MANAGER */}
            {activeTab === 'pricing' && (
              <div className="space-y-8">
                <h2 className="font-display text-2xl font-bold text-white">Manage Pricing Plans</h2>
                <div className="space-y-3">
                  {data.pricing.map((pl) => (
                    <div
                      key={pl.id}
                      className="rounded-xl bg-[#080808] border border-white/10 p-4 flex items-center justify-between gap-4"
                    >
                      <div>
                        <p className="font-display text-sm font-bold text-white">
                          {pl.planName}{' '}
                          <span className="font-mono text-[#A5FF00] ml-2">{pl.priceLabel}</span>
                        </p>
                        <p className="text-xs text-[#A0A0A0]">
                          {pl.category} · {pl.duration}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await authFetch(`/api/admin/pricing/${pl.id}`, { method: 'DELETE' });
                          await refresh();
                          flashNotice('Pricing plan deleted.');
                        }}
                        className="p-2 rounded-lg text-[#A0A0A0] hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="pt-6 border-t border-white/10 space-y-4">
                  <p className="text-xs font-semibold text-[#A5FF00] uppercase">Add Pricing Plan</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <select
                      value={newPlan.category}
                      onChange={(e) => setNewPlan((p) => ({ ...p, category: e.target.value }))}
                      className={inputCls}
                    >
                      {[
                        'Website Development',
                        'Social Media Management',
                        'SEO Services',
                        'Branding',
                        'Performance Marketing',
                      ].map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <input
                      placeholder="Plan Name"
                      value={newPlan.planName}
                      onChange={(e) => setNewPlan((p) => ({ ...p, planName: e.target.value }))}
                      className={inputCls}
                    />
                    <input
                      placeholder="Price (e.g. $2,400 or ₹45,000)"
                      value={newPlan.priceLabel}
                      onChange={(e) => setNewPlan((p) => ({ ...p, priceLabel: e.target.value }))}
                      className={inputCls}
                    />
                    <input
                      placeholder="Duration (e.g. 3 Weeks / Monthly)"
                      value={newPlan.duration}
                      onChange={(e) => setNewPlan((p) => ({ ...p, duration: e.target.value }))}
                      className={inputCls}
                    />
                  </div>
                  <input
                    placeholder="Short Description"
                    value={newPlan.description}
                    onChange={(e) => setNewPlan((p) => ({ ...p, description: e.target.value }))}
                    className={inputCls}
                  />
                  <input
                    placeholder="Features (comma separated)"
                    value={newPlan.featuresText}
                    onChange={(e) => setNewPlan((p) => ({ ...p, featuresText: e.target.value }))}
                    className={inputCls}
                  />
                  <div className="flex flex-wrap gap-6 text-xs text-white">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newPlan.isHighlighted}
                        onChange={(e) =>
                          setNewPlan((p) => ({ ...p, isHighlighted: e.target.checked }))
                        }
                      />
                      <span>Highlight as Featured Plan</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newPlan.isSamplePrice}
                        onChange={(e) =>
                          setNewPlan((p) => ({ ...p, isSamplePrice: e.target.checked }))
                        }
                      />
                      <span>Mark as Sample Price</span>
                    </label>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!newPlan.planName.trim() || !newPlan.priceLabel.trim()) return;
                      await authFetch('/api/admin/pricing', {
                        method: 'POST',
                        body: JSON.stringify({
                          ...newPlan,
                          features: newPlan.featuresText
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                          sortOrder: data.pricing.length + 1,
                        }),
                      });
                      setNewPlan({
                        category: 'Website Development',
                        planName: '',
                        priceLabel: '',
                        duration: '2–4 Weeks',
                        description: '',
                        featuresText: '',
                        isHighlighted: false,
                        isSamplePrice: false,
                      });
                      await refresh();
                      flashNotice('Pricing plan added.');
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#A5FF00] text-[#111111] text-xs font-extrabold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Pricing Plan</span>
                  </button>
                </div>
              </div>
            )}

            {/* 6. TESTIMONIALS MANAGER */}
            {activeTab === 'testimonials' && (
              <div className="space-y-8">
                <h2 className="font-display text-2xl font-bold text-white">
                  Verified Client Testimonials
                </h2>

                {data.testimonials.length === 0 ? (
                  <p className="text-sm text-[#A0A0A0]">
                    No verified reviews added yet. Add genuine client feedback below.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {data.testimonials.map((t) => (
                      <div
                        key={t.id}
                        className="rounded-xl bg-[#080808] border border-white/10 p-4 flex items-start justify-between gap-4"
                      >
                        <div>
                          <p className="font-display text-sm font-bold text-white">
                            {t.clientName} · {t.company} ({t.rating}/5)
                          </p>
                          <p className="text-xs text-[#A0A0A0] mt-1">{t.review}</p>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await authFetch(`/api/admin/testimonials/${t.id}`, {
                              method: 'DELETE',
                            });
                            await refresh();
                            flashNotice('Testimonial removed.');
                          }}
                          className="p-2 rounded-lg text-[#A0A0A0] hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-6 border-t border-white/10 space-y-4">
                  <p className="text-xs font-semibold text-[#A5FF00] uppercase">Add Verified Review</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      placeholder="Client Name"
                      value={newTestimonial.clientName}
                      onChange={(e) =>
                        setNewTestimonial((p) => ({ ...p, clientName: e.target.value }))
                      }
                      className={inputCls}
                    />
                    <input
                      placeholder="Company"
                      value={newTestimonial.company}
                      onChange={(e) =>
                        setNewTestimonial((p) => ({ ...p, company: e.target.value }))
                      }
                      className={inputCls}
                    />
                    <input
                      placeholder="Role / Title"
                      value={newTestimonial.role}
                      onChange={(e) => setNewTestimonial((p) => ({ ...p, role: e.target.value }))}
                      className={inputCls}
                    />
                    <input
                      placeholder="Service Delivered"
                      value={newTestimonial.service}
                      onChange={(e) =>
                        setNewTestimonial((p) => ({ ...p, service: e.target.value }))
                      }
                      className={inputCls}
                    />
                  </div>
                  <textarea
                    rows={3}
                    placeholder="Verified Client Review"
                    value={newTestimonial.review}
                    onChange={(e) => setNewTestimonial((p) => ({ ...p, review: e.target.value }))}
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!newTestimonial.clientName.trim() || !newTestimonial.review.trim()) return;
                      await authFetch('/api/admin/testimonials', {
                        method: 'POST',
                        body: JSON.stringify(newTestimonial),
                      });
                      setNewTestimonial({
                        clientName: '',
                        company: '',
                        role: '',
                        service: 'Website Design & Development',
                        review: '',
                        rating: 5,
                        avatarUrl: '',
                      });
                      await refresh();
                      flashNotice('Verified review published.');
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#A5FF00] text-[#111111] text-xs font-extrabold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Publish Review</span>
                  </button>
                </div>
              </div>
            )}

            {/* 7. CLIENT LOGOS MANAGER */}
            {activeTab === 'logos' && (
              <div className="space-y-8">
                <h2 className="font-display text-2xl font-bold text-white">Manage Client Logos</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {data.clientLogos.map((logo) => (
                    <div
                      key={logo.id}
                      className="rounded-xl bg-[#080808] border border-white/10 p-4 flex items-center justify-between gap-3"
                    >
                      <span className="text-sm font-semibold text-white">{logo.name}</span>
                      <button
                        type="button"
                        onClick={async () => {
                          await authFetch(`/api/admin/logos/${logo.id}`, { method: 'DELETE' });
                          await refresh();
                          flashNotice('Client logo removed.');
                        }}
                        className="p-2 rounded-lg text-[#A0A0A0] hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="pt-6 border-t border-white/10 space-y-4">
                  <p className="text-xs font-semibold text-[#A5FF00] uppercase">Add Client Logo</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      placeholder="Client Name"
                      value={newLogo.name}
                      onChange={(e) => setNewLogo((p) => ({ ...p, name: e.target.value }))}
                      className={inputCls}
                    />
                    <div className="flex gap-2">
                      <input
                        placeholder="Logo Image URL (optional)"
                        value={newLogo.logoUrl}
                        onChange={(e) => setNewLogo((p) => ({ ...p, logoUrl: e.target.value }))}
                        className={inputCls}
                      />
                      <label className="inline-flex items-center px-3.5 rounded-xl border border-white/15 hover:border-[#A5FF00] text-xs text-white cursor-pointer shrink-0">
                        <Upload className="w-4 h-4" />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(
                              e,
                              (url) => setNewLogo((p) => ({ ...p, logoUrl: url })),
                              { title: newLogo.name || 'Client Logo', category: 'Logos' }
                            )
                          }
                        />
                      </label>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!newLogo.name.trim()) return;
                      await authFetch('/api/admin/logos', {
                        method: 'POST',
                        body: JSON.stringify({ ...newLogo, sortOrder: data.clientLogos.length + 1 }),
                      });
                      setNewLogo({ name: '', logoUrl: '', websiteUrl: '' });
                      await refresh();
                      flashNotice('Client logo added to marquee.');
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#A5FF00] text-[#111111] text-xs font-extrabold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Logo</span>
                  </button>
                </div>
              </div>
            )}

            {/* 8. FAQS MANAGER */}
            {activeTab === 'faqs' && (
              <div className="space-y-8">
                <h2 className="font-display text-2xl font-bold text-white">Manage FAQs</h2>
                <div className="space-y-3">
                  {data.faqs.map((faq) => (
                    <div
                      key={faq.id}
                      className="rounded-xl bg-[#080808] border border-white/10 p-4 flex items-start justify-between gap-4"
                    >
                      <div>
                        <p className="text-[11px] font-mono text-[#A5FF00]">{faq.category}</p>
                        <p className="font-display text-sm font-bold text-white mt-0.5">
                          {faq.question}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await authFetch(`/api/admin/faqs/${faq.id}`, { method: 'DELETE' });
                          await refresh();
                          flashNotice('FAQ deleted.');
                        }}
                        className="p-2 rounded-lg text-[#A0A0A0] hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="pt-6 border-t border-white/10 space-y-4">
                  <p className="text-xs font-semibold text-[#A5FF00] uppercase">Add FAQ</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      placeholder="Category (e.g. SEO, Pricing)"
                      value={newFaq.category}
                      onChange={(e) => setNewFaq((p) => ({ ...p, category: e.target.value }))}
                      className={inputCls}
                    />
                    <input
                      placeholder="Question"
                      value={newFaq.question}
                      onChange={(e) => setNewFaq((p) => ({ ...p, question: e.target.value }))}
                      className={inputCls}
                    />
                  </div>
                  <textarea
                    rows={3}
                    placeholder="Answer"
                    value={newFaq.answer}
                    onChange={(e) => setNewFaq((p) => ({ ...p, answer: e.target.value }))}
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!newFaq.question.trim() || !newFaq.answer.trim()) return;
                      await authFetch('/api/admin/faqs', {
                        method: 'POST',
                        body: JSON.stringify({ ...newFaq, sortOrder: data.faqs.length + 1 }),
                      });
                      setNewFaq({ category: 'Website Development', question: '', answer: '' });
                      await refresh();
                      flashNotice('FAQ added.');
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#A5FF00] text-[#111111] text-xs font-extrabold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add FAQ</span>
                  </button>
                </div>
              </div>
            )}

            {/* 9. ENQUIRIES INBOX */}
            {activeTab === 'enquiries' && (
              <div className="space-y-6">
                <h2 className="font-display text-2xl font-bold text-white">
                  Project Enquiries ({enquiries.length})
                </h2>

                {enquiries.length === 0 ? (
                  <p className="text-sm text-[#A0A0A0]">
                    No project enquiries received yet. Submissions from the Contact form will appear here immediately.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {enquiries.map((enq) => (
                      <div
                        key={enq.id}
                        className="rounded-xl bg-[#080808] border border-white/10 p-5 space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <p className="font-display text-base font-bold text-white">
                              {enq.fullName}{' '}
                              {enq.companyName && (
                                <span className="text-[#A0A0A0] font-normal">
                                  · {enq.companyName}
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-[#A0A0A0] mt-0.5">
                              {enq.email} · {enq.phone}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              value={enq.status}
                              onChange={async (e) => {
                                await authFetch(`/api/admin/enquiries/${enq.id}`, {
                                  method: 'PATCH',
                                  body: JSON.stringify({ status: e.target.value }),
                                });
                                await loadAdminPrivateData();
                                flashNotice('Enquiry status updated.');
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#141414] border border-white/15 text-xs text-white"
                            >
                              <option value="new">New</option>
                              <option value="in_review">In Review</option>
                              <option value="contacted">Contacted</option>
                              <option value="archived">Archived</option>
                            </select>
                            <button
                              type="button"
                              onClick={async () => {
                                await authFetch(`/api/admin/enquiries/${enq.id}`, {
                                  method: 'DELETE',
                                });
                                await loadAdminPrivateData();
                                flashNotice('Enquiry deleted.');
                              }}
                              className="p-2 rounded-lg text-[#A0A0A0] hover:text-red-400 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <p className="text-xs font-mono text-[#A5FF00]">
                          {enq.services.join(', ')} · {enq.budget} · {enq.timeline}
                        </p>
                        <p className="text-sm text-white/90 leading-relaxed">{enq.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 10. MEDIA & PUBLIC ASSETS */}
            {activeTab === 'assets' && (
              <div className="space-y-8">
                <h2 className="font-display text-2xl font-bold text-white">Media &amp; Public Assets</h2>

                <div className="rounded-xl bg-[#080808] border border-white/10 p-5 space-y-4">
                  <p className="text-xs font-semibold text-[#A5FF00] uppercase">
                    Upload Image or Video Asset
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      placeholder="Asset Title"
                      value={uploadMeta.title}
                      onChange={(e) => setUploadMeta((p) => ({ ...p, title: e.target.value }))}
                      className={inputCls}
                    />
                    <input
                      placeholder="Category (e.g. Brand Guidelines, UI Kits)"
                      value={uploadMeta.category}
                      onChange={(e) => setUploadMeta((p) => ({ ...p, category: e.target.value }))}
                      className={inputCls}
                    />
                  </div>
                  <input
                    placeholder="Short Description"
                    value={uploadMeta.description}
                    onChange={(e) => setUploadMeta((p) => ({ ...p, description: e.target.value }))}
                    className={inputCls}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <label className="inline-flex items-center gap-2 text-xs text-white cursor-pointer">
                      <input
                        type="checkbox"
                        checked={uploadMeta.isPublicAsset}
                        onChange={(e) =>
                          setUploadMeta((p) => ({ ...p, isPublicAsset: e.target.checked }))
                        }
                      />
                      <span>Display on public /assets page</span>
                    </label>
                    <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#A5FF00] text-[#111111] text-xs font-extrabold cursor-pointer">
                      <Upload className="w-4 h-4" />
                      <span>Choose File &amp; Upload</span>
                      <input
                        type="file"
                        accept="image/*,video/mp4,video/webm"
                        className="hidden"
                        onChange={(e) =>
                          handleFileUpload(e, () => {}, {
                            title: uploadMeta.title || undefined,
                            category: uploadMeta.category,
                            description: uploadMeta.description,
                            isPublicAsset: uploadMeta.isPublicAsset,
                          })
                        }
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {allAssets.map((asset) => (
                    <div
                      key={asset.id}
                      className="rounded-xl bg-[#080808] border border-white/10 p-4 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-white truncate">{asset.title}</p>
                        <p className="text-xs text-[#A0A0A0] truncate">
                          {asset.category} · {asset.fileUrl}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await authFetch(`/api/admin/assets/${asset.id}`, { method: 'DELETE' });
                          await loadAdminPrivateData();
                          await refresh();
                          flashNotice('Asset deleted.');
                        }}
                        className="p-2 rounded-lg text-[#A0A0A0] hover:text-red-400 shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 11. CONTACT, WHATSAPP, SOCIAL & SEO */}
            {activeTab === 'contact' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-2xl font-bold text-white">
                    Contact, WhatsApp, Social &amp; SEO
                  </h2>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveSettings}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#A5FF00] text-[#111111] text-xs font-extrabold cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{saving ? 'Saving...' : 'Save Settings'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-white mb-1.5">
                      WhatsApp Number (with country code, e.g. +919876543210)
                    </label>
                    <input
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="+91..."
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-white mb-1.5">
                      WhatsApp Prefilled Message
                    </label>
                    <input
                      value={whatsappPrefill}
                      onChange={(e) => setWhatsappPrefill(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-white mb-1.5">
                      Contact Email
                    </label>
                    <input
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-white mb-1.5">
                      Contact Phone
                    </label>
                    <input
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white mb-1.5">
                    Office Address
                  </label>
                  <input
                    value={officeAddress}
                    onChange={(e) => setOfficeAddress(e.target.value)}
                    className={inputCls}
                  />
                </div>

                <div className="pt-4 border-t border-white/10 space-y-3">
                  <p className="text-xs font-semibold text-[#A5FF00] uppercase">Social Media Links</p>
                  {socialLinks.map((link, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        value={link.label}
                        onChange={(e) =>
                          setSocialLinks((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, label: e.target.value } : item
                            )
                          )
                        }
                        placeholder="Platform"
                        className={inputCls}
                      />
                      <input
                        value={link.url}
                        onChange={(e) =>
                          setSocialLinks((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, url: e.target.value } : item
                            )
                          )
                        }
                        placeholder="https://..."
                        className={inputCls}
                      />
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-white/10 space-y-4">
                  <p className="text-xs font-semibold text-[#A5FF00] uppercase">SEO Metadata</p>
                  <input
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    placeholder="Meta Title"
                    className={inputCls}
                  />
                  <textarea
                    rows={2}
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    placeholder="Meta Description"
                    className={inputCls}
                  />
                  <input
                    value={seoCanonical}
                    onChange={(e) => setSeoCanonical(e.target.value)}
                    placeholder="Canonical URL (optional)"
                    className={inputCls}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
