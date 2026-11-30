import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { useRouter } from '../hooks/useRouter';

const PRICING_CATEGORIES = [
  'Website Development',
  'All Plans',
  'Social Media Management',
  'Branding',
  'Performance Marketing',
];

interface PricingSectionProps {
  compactHeader?: boolean;
  onChoosePlan?: (category: string, planName: string) => void;
}

export function PricingSection({ compactHeader = false, onChoosePlan }: PricingSectionProps) {
  const { data } = useCms();
  const { navigate } = useRouter();
  const [activeCategory, setActiveCategory] = useState('Website Development');

  const plans =
    activeCategory === 'All Plans'
      ? data.pricing
      : data.pricing.filter((p) => p.category === activeCategory);

  const handlePlanClick = (category: string, planName: string) => {
    if (onChoosePlan) {
      onChoosePlan(category, planName);
    } else {
      navigate('/contact');
    }
  };

  return (
    <section id="pricing" className="py-24 sm:py-32 bg-[#080808] border-b border-white/10">
      <div className="max-w-[1200px] mx-auto px-6 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          {!compactHeader ? (
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#A5FF00] mb-4">
                Pricing &amp; Packages
              </p>
              <h2
                className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white leading-[1.08]"
                style={{ textWrap: 'balance' }}
              >
                Transparent pricing built for growing brands.
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#A0A0A0] leading-[1.65]">
                Clear, project-based website packages alongside tailored retainers for social media, branding, SEO, and paid advertising.
              </p>
            </div>
          ) : (
            <div />
          )}

          <div
            role="tablist"
            aria-label="Filter pricing by service category"
            className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#111111] border border-white/10"
          >
            {PRICING_CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#A5FF00] text-[#111111]'
                      : 'text-[#A0A0A0] hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {plans.map((plan) => (
            <article
              key={plan.id}
              className={`rounded-2xl p-7 sm:p-8 flex flex-col justify-between border transition-colors ${
                plan.isHighlighted
                  ? 'bg-[#141414] border-[#A5FF00]'
                  : 'bg-[#0E0E0E] border-white/10 hover:border-white/25'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-3 text-xs text-[#A0A0A0] mb-4">
                  <span>
                    {plan.category} · {plan.duration}
                  </span>
                  {plan.isHighlighted && (
                    <span className="text-[#A5FF00] font-semibold">Popular</span>
                  )}
                </div>

                <h3 className="font-display text-2xl font-bold tracking-[-0.02em] text-white">
                  {plan.planName}
                </h3>

                <p className="mt-2.5 text-sm text-[#A0A0A0] leading-[1.6]">
                  {plan.description}
                </p>

                <div className="mt-6 pb-6 border-b border-white/10">
                  <p className="font-mono text-2xl font-medium text-white tabular-nums">
                    {plan.priceLabel}
                  </p>
                </div>

                <ul className="mt-6 space-y-3">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-3 text-sm text-white/90">
                      <Check className="w-4 h-4 text-[#A5FF00] shrink-0 mt-0.5" strokeWidth={2.2} />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-4">
                <button
                  type="button"
                  onClick={() => handlePlanClick(plan.category, plan.planName)}
                  className={`w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full text-xs font-extrabold tracking-[0.06em] transition-all cursor-pointer ${
                    plan.isHighlighted
                      ? 'bg-[#A5FF00] text-[#111111] shadow-[0_0_24px_rgba(165,255,0,0.28)] hover:shadow-[0_0_34px_rgba(165,255,0,0.5)]'
                      : 'bg-white text-[#111111] hover:bg-[#A5FF00]'
                  }`}
                >
                  <span>START THIS PLAN</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
