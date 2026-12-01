import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { useRouter } from '../hooks/useRouter';
import { ResilientImage } from './ResilientImage';
import defaultFounderPortrait from '../assets/images/founder_portrait_1796021814961.jpg';

const DEFAULT_COFOUNDER_PORTRAIT = '/assets/aistudio/image_4453ea3d.png';

const GENERIC_ASSET_TITLES = new Set(['founder portrait', 'co-founder portrait']);

function getLatestLeadershipAsset(
  assets: { id: string | number; title: string; category: string; fileUrl: string; createdAt?: string | null }[],
  categoryKey: string
) {
  return [...assets]
    .filter((asset) => asset.category.toLowerCase() === categoryKey && Boolean(asset.fileUrl))
    .sort((a, b) => String(b.createdAt || b.id).localeCompare(String(a.createdAt || a.id)))[0];
}

function resolveDisplayName(title: string | undefined, fallback: string): string {
  const cleaned = (title || '').trim();
  if (!cleaned || GENERIC_ASSET_TITLES.has(cleaned.toLowerCase())) {
    return fallback;
  }
  return cleaned;
}

export function FounderSection() {
  const { data } = useCms();
  const { navigate } = useRouter();

  const founderAsset = getLatestLeadershipAsset(data.assets, 'founder');
  const coFounderAsset = getLatestLeadershipAsset(data.assets, 'co-founder');

  const leaders = [
    {
      key: 'founder',
      role: 'Founder & Creative Director',
      name: resolveDisplayName(founderAsset?.title, data.settings.brandName),
      focus: 'Brand Systems, Creative Direction & Web',
      portraitSrc: founderAsset?.fileUrl || defaultFounderPortrait,
      bio: `Leads creative direction, brand architecture, and conversion-focused web experiences—ensuring every flagship launched by ${data.settings.brandName} earns immediate trust and stands apart visually.`,
    },
    {
      key: 'co-founder',
      role: 'Co-Founder & Technical Director',
      name: resolveDisplayName(coFounderAsset?.title, data.settings.brandName),
      focus: 'Full-Stack Engineering, Product & Growth',
      portraitSrc: coFounderAsset?.fileUrl || DEFAULT_COFOUNDER_PORTRAIT,
      bio: `Spearheads technical engineering, scalable digital products, and performance acquisition—turning bold creative strategy into fast, reliable platforms built for measurable business momentum.`,
    },
  ];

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
        {/* Editorial Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end mb-14 sm:mb-16"
        >
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#A5FF00] mb-5">
              Meet The Founders
            </p>
            <h2
              className="font-display font-bold tracking-[-0.03em] text-white leading-[1.08]"
              style={{ fontSize: 'clamp(2rem, 4.2vw, 3.35rem)', textWrap: 'balance' }}
            >
              Built on creative clarity and disciplined engineering.
            </h2>
          </div>

          <div className="lg:col-span-5">
            <blockquote className="pl-5 border-l-2 border-[#A5FF00] text-base sm:text-lg font-medium text-white/90 leading-[1.6]">
              “We started {data.settings.brandName} with one shared belief: ambitious brands
              shouldn’t have to choose between standout creative direction and reliable technical
              execution.”
            </blockquote>
          </div>
        </motion.div>

        {/* Dual Leadership Portrait Grid (Founder & Co-Founder) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
          {leaders.map((leader, index) => (
            <motion.article
              key={leader.key}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="group flex flex-col rounded-2xl border border-white/10 bg-[#0D0D0D] overflow-hidden"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#111111]">
                <ResilientImage
                  src={leader.portraitSrc}
                  alt={`${leader.role} at ${data.settings.brandName}`}
                  fallbackTitle={leader.role}
                  fallbackSubtitle={data.settings.brandName}
                  className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#0D0D0D] via-[#0D0D0D]/55 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-4">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#A5FF00]">
                      {leader.role}
                    </p>
                    <p className="mt-1 font-display text-xl font-bold tracking-[-0.02em] text-white">
                      {leader.name}
                    </p>
                  </div>
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full bg-[#A5FF00] shadow-[0_0_12px_rgba(165,255,0,0.85)] shrink-0 mb-1.5"
                  />
                </div>
              </div>

              <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-5 border-t border-white/8">
                <p className="text-sm sm:text-[15px] text-[#A0A0A0] leading-[1.75]">
                  {leader.bio}
                </p>
                <div className="pt-4 border-t border-white/8 flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8A8A8A]">
                    Focus
                  </span>
                  <span className="font-display text-xs sm:text-sm font-semibold text-white text-right">
                    {leader.focus}
                  </span>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Studio Leadership Pillars & Direct CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="mt-12 pt-9 border-t border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-8"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-10 flex-1">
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

          <button
            type="button"
            onClick={handleStartConversation}
            className="inline-flex items-center justify-center gap-2.5 h-12 px-7 rounded-full bg-[#A5FF00] text-[#111111] font-display text-xs font-extrabold tracking-[0.06em] uppercase shadow-[0_0_26px_rgba(165,255,0,0.28)] hover:scale-[1.02] transition-transform cursor-pointer shrink-0"
          >
            <span>Work With Our Studio</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
