import { useState, useEffect, type FormEvent } from 'react';
import { ArrowRight, Check, Loader2, Mail, MessageCircle } from 'lucide-react';
import { useCms } from '../context/CmsContext';

interface ContactSectionProps {
  initialService?: string;
}

const SERVICE_OPTIONS = [
  'Website Design & Development',
  'Social Media Marketing',
  'Performance Marketing & Advertising',
  'Branding & Creative Design',
  'App Development',
  'SEO & Digital Growth',
];

const BUDGET_RANGES = [
  'Under $2,000',
  '$2,000 – $5,000',
  '$5,000 – $10,000',
  '$10,000 – $25,000',
  '$25,000+',
  'Monthly Retainer / Custom Scope',
];

const TIMELINES = [
  'Immediate (Within 2 weeks)',
  '1 Month',
  '1–3 Months',
  'Flexible / Exploring',
];

export function ContactSection({ initialService = '' }: ContactSectionProps) {
  const { data } = useCms();
  const { settings } = data;

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [selectedServices, setSelectedServices] = useState<string[]>(() =>
    initialService ? [initialService] : ['Website Design & Development']
  );
  const [budget, setBudget] = useState(BUDGET_RANGES[1]);
  const [timeline, setTimeline] = useState(TIMELINES[1]);
  const [description, setDescription] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<number | null>(null);

  useEffect(() => {
    if (initialService && !selectedServices.includes(initialService)) {
      setSelectedServices([initialService]);
    }
  }, [initialService]);

  const toggleService = (label: string) => {
    setSelectedServices((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
    if (errors.services) setErrors((p) => ({ ...p, services: '' }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const nextErrors: Record<string, string> = {};

    if (fullName.trim().length < 2) nextErrors.fullName = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (phone.replace(/[^0-9]/g, '').length < 7) {
      nextErrors.phone = 'Please enter a valid phone number.';
    }
    if (selectedServices.length === 0) {
      nextErrors.services = 'Select at least one service.';
    }
    if (description.trim().length < 10) {
      nextErrors.description = 'Tell us briefly about your project goals (min 10 characters).';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          companyName,
          websiteUrl,
          services: selectedServices,
          budget,
          timeline,
          description,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Could not submit your enquiry.');
      }
      setSubmittedId(json.enquiry?.id ?? Date.now());
    } catch (err: unknown) {
      setServerError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const cleanWhatsapp = (settings.whatsappNumber || '').replace(/[^0-9]/g, '');

  return (
    <section id="contact" className="py-24 sm:py-32 bg-[#080808]">
      <div className="max-w-[1200px] mx-auto px-6 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#A5FF00] mb-4">
              Start a Project
            </p>
            <h2
              className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-white leading-[1.06]"
              style={{ textWrap: 'balance' }}
            >
              Have a Project in Mind?
            </h2>
            <p className="mt-5 text-base sm:text-lg text-[#A0A0A0] leading-[1.65]">
              Let&apos;s turn your ideas into something extraordinary.
            </p>

            <div className="mt-10 pt-8 border-t border-white/10 space-y-6">
              <div>
                <p className="text-xs text-[#A0A0A0] mb-1.5">Direct Email</p>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="inline-flex items-center gap-2.5 font-display text-base font-semibold text-white hover:text-[#A5FF00] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#A5FF00]" />
                  <span>{settings.contactEmail}</span>
                </a>
              </div>

              {cleanWhatsapp.length >= 8 && (
                <div>
                  <p className="text-xs text-[#A0A0A0] mb-1.5">WhatsApp Direct</p>
                  <a
                    href={`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
                      settings.whatsappPrefill
                    )}`}
                    className="inline-flex items-center gap-2.5 font-mono text-sm font-medium text-white hover:text-[#A5FF00] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#A5FF00]" />
                    <span>{settings.whatsappNumber}</span>
                  </a>
                </div>
              )}

              {settings.contactPhone && (
                <div>
                  <p className="text-xs text-[#A0A0A0] mb-1.5">Phone</p>
                  <p className="font-mono text-sm text-white tabular-nums">{settings.contactPhone}</p>
                </div>
              )}

              <div>
                <p className="text-xs text-[#A0A0A0] mb-1.5">Studio</p>
                <p className="text-sm text-white/90">{settings.officeAddress}</p>
              </div>
            </div>
          </div>

          {/* Right Column: Full 9-Field Validated Form */}
          <div className="lg:col-span-7 rounded-2xl bg-[#0F0F0F] border border-white/10 p-6 sm:p-10">
            {submittedId !== null ? (
              <div className="py-10">
                <div className="w-12 h-12 rounded-full bg-[#A5FF00] text-[#111111] flex items-center justify-center mb-6">
                  <Check className="w-6 h-6" strokeWidth={2.5} />
                </div>
                <p className="font-mono text-xs text-[#A5FF00] tabular-nums">
                  Enquiry Saved · Ref #STM-{submittedId}
                </p>
                <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white">
                  Thank you, {fullName}.
                </h3>
                <p className="mt-3 text-sm sm:text-base text-[#A0A0A0] leading-[1.65] max-w-lg">
                  Your project enquiry has been securely stored in our system. Our creative and technical directors will review your brief and respond within one business day.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedId(null);
                    setFullName('');
                    setEmail('');
                    setPhone('');
                    setCompanyName('');
                    setWebsiteUrl('');
                    setDescription('');
                  }}
                  className="mt-8 px-6 py-3 rounded-full border border-white/20 hover:border-[#A5FF00] text-xs font-bold text-white hover:text-[#A5FF00] transition-colors cursor-pointer"
                >
                  SUBMIT ANOTHER ENQUIRY
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                {serverError && (
                  <div
                    role="alert"
                    className="p-4 rounded-xl bg-red-500/10 border border-red-500/40 text-sm text-red-200"
                  >
                    {serverError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="enq-name" className="block text-xs font-semibold text-white mb-2">
                      Full Name *
                    </label>
                    <input
                      id="enq-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (errors.fullName) setErrors((p) => ({ ...p, fullName: '' }));
                      }}
                      placeholder="Your full name"
                      className="w-full px-4 py-3 rounded-xl bg-[#080808] border border-white/15 focus:border-[#A5FF00] text-sm text-white placeholder:text-[#666666] outline-none transition-colors"
                    />
                    {errors.fullName && (
                      <p className="mt-1.5 text-xs text-red-400">{errors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="enq-email" className="block text-xs font-semibold text-white mb-2">
                      Email Address *
                    </label>
                    <input
                      id="enq-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                      }}
                      placeholder="name@company.com"
                      className="w-full px-4 py-3 rounded-xl bg-[#080808] border border-white/15 focus:border-[#A5FF00] text-sm text-white placeholder:text-[#666666] outline-none transition-colors"
                    />
                    {errors.email && (
                      <p className="mt-1.5 text-xs text-red-400">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="enq-phone" className="block text-xs font-semibold text-white mb-2">
                      Phone Number *
                    </label>
                    <input
                      id="enq-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (errors.phone) setErrors((p) => ({ ...p, phone: '' }));
                      }}
                      placeholder="+91 / +1 ..."
                      className="w-full px-4 py-3 rounded-xl bg-[#080808] border border-white/15 focus:border-[#A5FF00] text-sm text-white placeholder:text-[#666666] outline-none transition-colors"
                    />
                    {errors.phone && (
                      <p className="mt-1.5 text-xs text-red-400">{errors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="enq-company" className="block text-xs font-semibold text-white mb-2">
                      Company Name
                    </label>
                    <input
                      id="enq-company"
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Your brand or company"
                      className="w-full px-4 py-3 rounded-xl bg-[#080808] border border-white/15 focus:border-[#A5FF00] text-sm text-white placeholder:text-[#666666] outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="enq-website" className="block text-xs font-semibold text-white mb-2">
                    Website URL (Optional)
                  </label>
                  <input
                    id="enq-website"
                    type="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://yourwebsite.com"
                    className="w-full px-4 py-3 rounded-xl bg-[#080808] border border-white/15 focus:border-[#A5FF00] text-sm text-white placeholder:text-[#666666] outline-none transition-colors"
                  />
                </div>

                {/* Multi-select Services */}
                <div>
                  <p className="text-xs font-semibold text-white mb-2.5">Select Services *</p>
                  <div className="flex flex-wrap gap-2">
                    {SERVICE_OPTIONS.map((serviceLabel) => {
                      const active = selectedServices.includes(serviceLabel);
                      return (
                        <button
                          key={serviceLabel}
                          type="button"
                          onClick={() => toggleService(serviceLabel)}
                          aria-pressed={active}
                          className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#A5FF00] text-[#111111] border-[#A5FF00]'
                              : 'bg-[#080808] text-[#A0A0A0] border-white/15 hover:border-white/40 hover:text-white'
                          }`}
                        >
                          {serviceLabel}
                        </button>
                      );
                    })}
                  </div>
                  {errors.services && (
                    <p className="mt-1.5 text-xs text-red-400">{errors.services}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="enq-budget" className="block text-xs font-semibold text-white mb-2">
                      Project Budget
                    </label>
                    <select
                      id="enq-budget"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#080808] border border-white/15 focus:border-[#A5FF00] text-sm text-white outline-none transition-colors"
                    >
                      {BUDGET_RANGES.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="enq-timeline" className="block text-xs font-semibold text-white mb-2">
                      Project Timeline
                    </label>
                    <select
                      id="enq-timeline"
                      value={timeline}
                      onChange={(e) => setTimeline(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#080808] border border-white/15 focus:border-[#A5FF00] text-sm text-white outline-none transition-colors"
                    >
                      {TIMELINES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="enq-desc" className="block text-xs font-semibold text-white mb-2">
                    Project Description *
                  </label>
                  <textarea
                    id="enq-desc"
                    rows={4}
                    value={description}
                    onChange={(e) => {
                      setDescription(e.target.value);
                      if (errors.description) setErrors((p) => ({ ...p, description: '' }));
                    }}
                    placeholder="Share your goals, deliverables, target audience, or reference links..."
                    className="w-full px-4 py-3 rounded-xl bg-[#080808] border border-white/15 focus:border-[#A5FF00] text-sm text-white placeholder:text-[#666666] outline-none transition-colors resize-y"
                  />
                  {errors.description && (
                    <p className="mt-1.5 text-xs text-red-400">{errors.description}</p>
                  )}
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-w-[260px] h-[54px] px-8 rounded-full bg-[#A5FF00] text-[#111111] font-display text-xs font-extrabold tracking-[0.06em] shadow-[0_0_28px_rgba(165,255,0,0.3)] hover:shadow-[0_0_40px_rgba(165,255,0,0.52)] disabled:opacity-60 transition-all cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>SENDING ENQUIRY...</span>
                      </>
                    ) : (
                      <>
                        <span>SEND PROJECT ENQUIRY</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
