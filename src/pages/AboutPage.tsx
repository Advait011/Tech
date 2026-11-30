import { ArrowRight } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { useRouter } from '../hooks/useRouter';
import { usePageSeo } from '../hooks/usePageSeo';
import { GlobalReachSection } from '../components/GlobalReachSection';
import { ProcessSection } from '../components/ProcessSection';
import { WhyChooseUsSection } from '../components/WhyChooseUsSection';
import { FounderSection } from '../components/FounderSection';
import { ResilientImage } from '../components/ResilientImage';

export function AboutPage() {
  const { data } = useCms();
  const { navigate } = useRouter();

  usePageSeo({
    title: 'About Us — SALAR TECH MEDIA',
    description:
      'Discover SALAR TECH MEDIA: a creative digital agency blending editorial design, engineering precision, and performance strategy.',
  });

  return (
    <div className="bg-[#080808] pt-36 sm:pt-44">
      <section className="pb-20 sm:pb-28 border-b border-white/10">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-8">
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#A5FF00] mb-5">
            About {data.settings.brandName}
          </p>
          <h1
            className="font-display font-bold tracking-[-0.035em] text-white leading-[1.05] max-w-4xl"
            style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)', textWrap: 'balance' }}
          >
            Where creative intelligence meets disciplined engineering.
          </h1>
          <p className="mt-7 text-base sm:text-xl text-[#A0A0A0] leading-[1.65] max-w-2xl">
            SALAR TECH MEDIA is an independent creative digital agency focused on building high-contrast digital products, enduring visual identities, and performance-driven marketing systems.
          </p>

          <div className="mt-14 aspect-[16/8] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#111111]">
            <ResilientImage
              src={data.settings.heroFallbackImage}
              alt="SALAR TECH MEDIA creative studio interior"
              fallbackTitle="SALAR TECH MEDIA"
              fallbackSubtitle="Creative Direction & Engineering Studio"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                num: '01',
                title: 'Editorial Restraint',
                body: 'Every pixel, typographic scale, and motion curve is intentional. We eliminate visual clutter so your audience focuses on what drives action.',
              },
              {
                num: '02',
                title: 'Full-Stack Ownership',
                body: 'Design and development happen side by side—ensuring responsive accuracy, fast performance, clean SEO markup, and reliable backends.',
              },
              {
                num: '03',
                title: 'Transparent Execution',
                body: 'No inflated vanity statistics or hidden retainers. Every project runs on documented milestones, editable CMS systems, and direct access to senior leads.',
              },
            ].map((pillar) => (
              <div
                key={pillar.num}
                className="rounded-2xl bg-[#0F0F0F] border border-white/10 p-7"
              >
                <p className="font-mono text-xs text-[#A5FF00] mb-4">{pillar.num}.</p>
                <h2 className="font-display text-xl font-bold text-white">{pillar.title}</h2>
                <p className="mt-3 text-sm text-[#A0A0A0] leading-[1.65]">{pillar.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FounderSection />
      <GlobalReachSection />
      <ProcessSection />
      <WhyChooseUsSection />

      <section className="py-24 bg-[#080808]">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-8 text-center">
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white">
            Ready to build something distinctive?
          </h2>
          <p className="mt-4 text-base text-[#A0A0A0] max-w-xl mx-auto">
            Share your project vision and we will prepare a clear roadmap tailored to your timeline.
          </p>
          <button
            type="button"
            onClick={() => navigate('/contact')}
            className="mt-8 inline-flex items-center justify-center gap-2 min-w-[250px] h-[54px] px-8 rounded-full bg-[#A5FF00] text-[#111111] font-display text-xs font-extrabold tracking-[0.06em] shadow-[0_0_30px_rgba(165,255,0,0.35)] hover:scale-[1.02] transition-all cursor-pointer"
          >
            <span>START A PROJECT</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
