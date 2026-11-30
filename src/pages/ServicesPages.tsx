import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { useRouter } from '../hooks/useRouter';
import { usePageSeo } from '../hooks/usePageSeo';
import { ServicesSection } from '../components/ServicesSection';
import { ProcessSection } from '../components/ProcessSection';
import { ResilientImage } from '../components/ResilientImage';

export function ServicesIndexPage() {
  usePageSeo({
    title: 'Services — SALAR TECH MEDIA',
    description:
      'Explore SALAR TECH MEDIA services: Website Design & Development, Social Media Marketing, Performance Marketing, Branding, App Development, and SEO.',
  });

  return (
    <div className="bg-[#080808] pt-36 sm:pt-44">
      <section className="pb-12">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-8">
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#A5FF00] mb-5">
            Capabilities
          </p>
          <h1
            className="font-display font-bold tracking-[-0.035em] text-white leading-[1.05] max-w-4xl"
            style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)', textWrap: 'balance' }}
          >
            Digital services engineered for clarity and growth.
          </h1>
          <p className="mt-6 text-base sm:text-xl text-[#A0A0A0] leading-[1.65] max-w-2xl">
            Select any discipline below to view detailed deliverables, expected timelines, and how we execute from discovery to launch.
          </p>
        </div>
      </section>
      <ServicesSection compactHeader />
      <ProcessSection />
    </div>
  );
}

interface ServiceDetailPageProps {
  slug: string;
  onInquireService: (serviceTitle: string) => void;
}

export function ServiceDetailPage({ slug, onInquireService }: ServiceDetailPageProps) {
  const { data } = useCms();
  const { navigate } = useRouter();
  const service = data.services.find((s) => s.slug === slug);

  usePageSeo({
    title: service ? `${service.title} — SALAR TECH MEDIA` : 'Service — SALAR TECH MEDIA',
    description:
      service?.shortDescription || 'Explore SALAR TECH MEDIA digital agency services.',
  });

  if (!service) {
    return (
      <div className="min-h-screen bg-[#080808] pt-44 pb-24 px-6 text-center">
        <h1 className="font-display text-3xl font-bold text-white">Service not found</h1>
        <button
          type="button"
          onClick={() => navigate('/services')}
          className="mt-6 px-6 py-3 rounded-full bg-[#A5FF00] text-[#111111] text-xs font-bold cursor-pointer"
        >
          Back to All Services
        </button>
      </div>
    );
  }

  const otherServices = data.services.filter((s) => s.slug !== service.slug).slice(0, 3);

  return (
    <div className="bg-[#080808] pt-36 sm:pt-44 pb-24">
      <div className="max-w-[1200px] mx-auto px-6 sm:px-8">
        <button
          type="button"
          onClick={() => navigate('/services')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#A0A0A0] hover:text-[#A5FF00] mb-8 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Services</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start pb-16 border-b border-white/10">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs text-[#A5FF00] mb-4">
              {service.numberLabel}. · Typical Timeline: {service.timeline}
            </p>
            <h1
              className="font-display font-bold tracking-[-0.035em] text-white leading-[1.06]"
              style={{ fontSize: 'clamp(2.25rem, 5vw, 4.25rem)', textWrap: 'balance' }}
            >
              {service.title}
            </h1>
            <p className="mt-6 text-base sm:text-lg text-[#A0A0A0] leading-[1.7]">
              {service.fullDescription}
            </p>

            <div className="mt-10">
              <button
                type="button"
                onClick={() => {
                  onInquireService(service.title);
                  navigate('/contact');
                }}
                className="inline-flex items-center justify-center gap-2.5 min-w-[250px] h-[54px] px-8 rounded-full bg-[#A5FF00] text-[#111111] font-display text-xs font-extrabold tracking-[0.06em] shadow-[0_0_30px_rgba(165,255,0,0.34)] hover:scale-[1.02] transition-all cursor-pointer"
              >
                <span>START A PROJECT</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#111111] aspect-[4/3]">
              <ResilientImage
                src={service.imageUrl}
                alt={service.title}
                fallbackTitle={service.title}
                fallbackSubtitle="SALAR TECH MEDIA"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Deliverables Breakdown */}
        <div className="py-16 border-b border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#A5FF00] mb-3">
              Key Deliverables
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              What you receive with every engagement.
            </h2>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {service.deliverables.map((item) => (
              <div
                key={item}
                className="rounded-xl bg-[#0F0F0F] border border-white/10 p-5 flex items-start gap-3"
              >
                <span className="w-6 h-6 rounded-full bg-[#A5FF00]/15 text-[#A5FF00] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                </span>
                <span className="text-sm font-medium text-white leading-relaxed">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Related Services */}
        <div className="pt-16">
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#A0A0A0] mb-6">
            Explore Other Capabilities
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {otherServices.map((other) => (
              <button
                key={other.slug}
                type="button"
                onClick={() => navigate(`/services/${other.slug}`)}
                className="text-left rounded-2xl bg-[#0F0F0F] border border-white/10 hover:border-[#A5FF00]/50 p-6 transition-colors cursor-pointer group"
              >
                <span className="font-mono text-xs text-[#A5FF00]">{other.numberLabel}.</span>
                <h3 className="mt-2 font-display text-lg font-bold text-white group-hover:text-[#A5FF00] transition-colors">
                  {other.title}
                </h3>
                <p className="mt-2 text-xs text-[#A0A0A0] leading-relaxed">
                  {other.shortDescription}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
