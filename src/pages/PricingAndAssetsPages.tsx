import { Download, ArrowUpRight } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { useRouter } from '../hooks/useRouter';
import { usePageSeo } from '../hooks/usePageSeo';
import { PricingSection } from '../components/PricingSection';
import { FAQ } from '../components/FAQ';
import { ContactSection } from '../components/ContactSection';
import { ResilientImage } from '../components/ResilientImage';

interface PricingPageProps {
  onSelectPlan: (category: string) => void;
}

export function PricingPage({ onSelectPlan }: PricingPageProps) {
  const { navigate } = useRouter();

  usePageSeo({
    title: 'Pricing & Packages — SALAR TECH MEDIA',
    description:
      'Transparent, configurable pricing plans for Website Development, Social Media Management, SEO, Branding, and Performance Marketing.',
  });

  return (
    <div className="bg-[#080808] pt-36 sm:pt-44">
      <section className="pb-8">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-8">
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#A5FF00] mb-5">
            Investment
          </p>
          <h1
            className="font-display font-bold tracking-[-0.035em] text-white leading-[1.05] max-w-4xl"
            style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)', textWrap: 'balance' }}
          >
            Flexible plans built around real deliverables.
          </h1>
          <p className="mt-6 text-base sm:text-xl text-[#A0A0A0] leading-[1.65] max-w-2xl">
            Browse sample plans across every service line below. Every tier is configurable through the Admin Dashboard and customized during discovery.
          </p>
        </div>
      </section>
      <PricingSection
        compactHeader
        onChoosePlan={(category) => {
          onSelectPlan(category);
          navigate('/contact');
        }}
      />
      <FAQ />
    </div>
  );
}

export function AssetsPage() {
  const { data } = useCms();
  const { navigate } = useRouter();

  usePageSeo({
    title: 'Brand Assets & Resources — SALAR TECH MEDIA',
    description:
      'Download official SALAR TECH MEDIA brand kits, UI lookbooks, press photography, and creative guides.',
  });

  return (
    <div className="bg-[#080808] pt-36 sm:pt-44 pb-24">
      <div className="max-w-[1200px] mx-auto px-6 sm:px-8">
        <div className="max-w-3xl mb-16">
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#A5FF00] mb-5">
            Assets &amp; Press Kit
          </p>
          <h1
            className="font-display font-bold tracking-[-0.035em] text-white leading-[1.05]"
            style={{ fontSize: 'clamp(2.5rem, 6vw, 4.75rem)', textWrap: 'balance' }}
          >
            Brand guidelines, studio media, and creative resources.
          </h1>
          <p className="mt-6 text-base sm:text-lg text-[#A0A0A0] leading-[1.65]">
            Publicly shared brand kits, studio lookbooks, and creative resources curated by SALAR TECH MEDIA.
          </p>
        </div>

        {data.assets.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#0F0F0F] p-12 text-center">
            <p className="font-display text-lg font-bold text-white">No public assets published yet.</p>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="mt-5 px-6 py-2.5 rounded-full bg-[#A5FF00] text-[#111111] text-xs font-bold cursor-pointer"
            >
              Request Press Kit
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {data.assets.map((asset) => (
              <article
                key={asset.id}
                className="rounded-2xl bg-[#0F0F0F] border border-white/10 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/10] bg-[#141414] border-b border-white/10 overflow-hidden">
                    {asset.assetType === 'video' ? (
                      <video
                        src={asset.fileUrl}
                        controls
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ResilientImage
                        src={asset.fileUrl}
                        alt={asset.title}
                        fallbackTitle={asset.title}
                        fallbackSubtitle={asset.category}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="p-7">
                    <p className="text-xs font-mono text-[#A5FF00] mb-2">
                      {asset.category} · {asset.assetType.replace('_', ' ')}
                    </p>
                    <h2 className="font-display text-xl font-bold text-white">{asset.title}</h2>
                    {asset.description && (
                      <p className="mt-2.5 text-sm text-[#A0A0A0] leading-[1.65]">
                        {asset.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-7 pb-7 pt-2 flex items-center justify-between gap-4">
                  <a
                    href={asset.fileUrl}
                    download
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#111111] hover:bg-[#A5FF00] text-xs font-bold transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Asset</span>
                  </a>
                  <a
                    href={asset.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#A0A0A0] hover:text-white transition-colors"
                  >
                    <span>Preview</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface ContactPageProps {
  initialService: string;
}

export function ContactPage({ initialService }: ContactPageProps) {
  usePageSeo({
    title: 'Contact & Start a Project — SALAR TECH MEDIA',
    description:
      'Have a project in mind? Submit your project enquiry or contact SALAR TECH MEDIA directly to get started.',
  });

  return (
    <div className="bg-[#080808] pt-24 sm:pt-32">
      <ContactSection initialService={initialService} />
      <FAQ />
    </div>
  );
}

export function LegalPage({ type }: { type: 'privacy' | 'terms' }) {
  const { data } = useCms();

  usePageSeo({
    title:
      type === 'privacy'
        ? 'Privacy Policy — SALAR TECH MEDIA'
        : 'Terms & Conditions — SALAR TECH MEDIA',
    description:
      type === 'privacy'
        ? 'Privacy practices and client enquiry data handling for SALAR TECH MEDIA.'
        : 'Terms and conditions governing digital agency services provided by SALAR TECH MEDIA.',
  });

  return (
    <div className="bg-[#080808] pt-36 sm:pt-44 pb-24">
      <div className="max-w-[820px] mx-auto px-6 sm:px-8">
        <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#A5FF00] mb-4">
          Legal Documentation
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white mb-10">
          {type === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
        </h1>

        <div className="space-y-8 text-sm sm:text-base text-[#A0A0A0] leading-[1.75] border-t border-white/10 pt-10">
          {type === 'privacy' ? (
            <>
              <section>
                <h2 className="font-display text-xl font-bold text-white mb-3">
                  1. Information We Collect
                </h2>
                <p>
                  {data.settings.brandName} collects only the information you explicitly submit through our project enquiry forms, including your full name, email address, phone number, company name, website URL, requested services, budget, timeline, and project brief.
                </p>
              </section>
              <section>
                <h2 className="font-display text-xl font-bold text-white mb-3">
                  2. How Information Is Used
                </h2>
                <p>
                  Submitted details are stored securely in our protected database solely to evaluate your project requirements, prepare written proposals, and communicate regarding your enquiry. We never sell or lease contact details to third parties.
                </p>
              </section>
              <section>
                <h2 className="font-display text-xl font-bold text-white mb-3">
                  3. Data Removal &amp; Inquiries
                </h2>
                <p>
                  To request inspection or deletion of any enquiry record, email{' '}
                  <a href={`mailto:${data.settings.contactEmail}`} className="text-[#A5FF00] underline">
                    {data.settings.contactEmail}
                  </a>
                  .
                </p>
              </section>
            </>
          ) : (
            <>
              <section>
                <h2 className="font-display text-xl font-bold text-white mb-3">
                  1. Scope &amp; Proposals
                </h2>
                <p>
                  All pricing displayed on this website represents configurable starting structures. Exact deliverables, project timelines, revision rounds, and payment schedules are confirmed in a formal written agreement prior to project commencement.
                </p>
              </section>
              <section>
                <h2 className="font-display text-xl font-bold text-white mb-3">
                  2. Intellectual Property &amp; Ownership
                </h2>
                <p>
                  Upon complete settlement of project invoices, clients receive full ownership rights to custom visual assets, brand identity files, and bespoke software source code produced under their engagement scope.
                </p>
              </section>
              <section>
                <h2 className="font-display text-xl font-bold text-white mb-3">
                  3. Confidentiality
                </h2>
                <p>
                  All business briefs, unpublished designs, analytics credentials, and strategic documents shared with {data.settings.brandName} are treated as strictly confidential.
                </p>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
