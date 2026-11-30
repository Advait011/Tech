import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { useRouter } from '../hooks/useRouter';
import { ResilientImage } from './ResilientImage';
import defaultFounderPortrait from '../assets/images/founder_portrait_1796021814961.jpg';

export function FounderSection() {
  const { data } = useCms();
  const { navigate } = useRouter();

  // If the admin uploads a custom portrait under category "Founder", use the newest one automatically
  const uploadedFounderAsset = [...data.assets]
    .filter((asset) => asset.category.toLowerCase() === 'founder' && Boolean(asset.fileUrl))
    .sort((a, b) =>
      String(b.createdAt || b.id).localeCompare(String(a.createdAt || a.id))
    )[0];
  const portraitSrc = uploadedFounderAsset?.fileUrl || defaultFounderPortrait;

  const handleStartConversation = () => {
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/contact');
    }
  };

  return (
    <section
      id="founder"
      className="relative py-24 sm:py-32 bg-[#080808] border-t border-white/10 overflow-hidden"
    >
      <div className="max-w-[1200px] mx-auto px-6 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Founder Portrait */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative group">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-white/12 bg-[#111111]">
                <ResilientImage
                  src={portraitSrc}
                  alt={`Founder & Creative Director of ${data.settings.brandName}`}
                  fallbackTitle="Founder & Creative Director"
                  fallbackSubtitle={data.settings.brandName}
                  className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#080808]/95 via-[#080808]/45 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-4">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#A5FF00]">
                      Founder &amp; Creative Director
                    </p>
                    <p className="mt-1 font-display text-lg font-bold tracking-[-0.02em] text-white">
                      {data.settings.brandName}
                    </p>
                  </div>
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full bg-[#A5FF00] shadow-[0_0_12px_rgba(165,255,0,0.85)] shrink-0 mb-1.5"
                  />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Editorial Founder Story */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#A5FF00] mb-5">
              Meet The Founder
            </p>

            <h2
              className="font-display font-bold tracking-[-0.03em] text-white leading-[1.08]"
              style={{ fontSize: 'clamp(2rem, 4.2vw, 3.35rem)', textWrap: 'balance' }}
            >
              Built on creative clarity and disciplined engineering.
            </h2>

            <blockquote className="mt-8 pl-5 border-l-2 border-[#A5FF00] text-lg sm:text-xl font-medium text-white/95 leading-[1.55]">
              “I started {data.settings.brandName} with one belief: ambitious brands shouldn’t have
              to choose between standout creative direction and reliable technical execution.”
            </blockquote>

            <div className="mt-6 space-y-4 text-sm sm:text-base text-[#A0A0A0] leading-[1.75]">
              <p>
                Across years of building websites, visual identities, product interfaces, and
                growth campaigns, I saw too many growing businesses held back by fragmented teams
                and generic templates that failed to earn trust. {data.settings.brandName} brings
                strategy, high-contrast design, full-stack engineering, and performance marketing
                together under one accountable studio.
              </p>
              <p>
                Every engagement—from a founder’s first digital flagship to a complete brand and
                acquisition overhaul—remains founder-led from discovery through launch, ensuring
                speed, craft, and measurable business momentum in every detail.
              </p>
            </div>

            <div className="mt-9 pt-7 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#A0A0A0]">
                  Discipline
                </p>
                <p className="mt-1.5 font-display text-sm font-semibold text-white">
                  Brand, Web &amp; Growth
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#A0A0A0]">
                  Leadership
                </p>
                <p className="mt-1.5 font-display text-sm font-semibold text-white">
                  Direct Founder Oversight
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#A0A0A0]">
                  Track Record
                </p>
                <p className="mt-1.5 font-display text-sm font-semibold text-white">
                  120+ Delivered Projects
                </p>
              </div>
            </div>

            <div className="mt-9">
              <button
                type="button"
                onClick={handleStartConversation}
                className="inline-flex items-center gap-2.5 h-12 px-7 rounded-full bg-[#A5FF00] text-[#111111] font-display text-xs font-extrabold tracking-[0.06em] uppercase shadow-[0_0_26px_rgba(165,255,0,0.28)] hover:scale-[1.02] transition-transform cursor-pointer"
              >
                <span>Work With Our Studio</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
