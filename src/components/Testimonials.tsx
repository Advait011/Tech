import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Star, ArrowUpRight } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { useRouter } from '../hooks/useRouter';

export function Testimonials() {
  const { data } = useCms();
  const { navigate } = useRouter();
  const [current, setCurrent] = useState(0);

  const items = data.testimonials;
  const activeIndex = items.length > 0 ? current % items.length : 0;
  const active = items[activeIndex];

  const handlePrev = () => {
    if (items.length === 0) return;
    setCurrent((prev) => (prev - 1 + items.length) % items.length);
  };

  const handleNext = () => {
    if (items.length === 0) return;
    setCurrent((prev) => (prev + 1) % items.length);
  };

  return (
    <section id="testimonials" className="py-24 sm:py-32 bg-[#080808] border-b border-white/10">
      <div className="max-w-[1200px] mx-auto px-6 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-14">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#A5FF00] mb-4">
              Client Testimonials
            </p>
            <h2
              className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white leading-[1.08]"
              style={{ textWrap: 'balance' }}
            >
              Verified words from the teams we partner with.
            </h2>
          </div>

          {items.length > 1 && (
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous testimonial"
                className="w-11 h-11 rounded-full border border-white/15 hover:border-[#A5FF00] text-white hover:text-[#A5FF00] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next testimonial"
                className="w-11 h-11 rounded-full border border-white/15 hover:border-[#A5FF00] text-white hover:text-[#A5FF00] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#0F0F0F] p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <p className="font-display text-xl font-bold text-white">
                Genuine Client Reviews Only
              </p>
              <p className="mt-2 text-sm text-[#A0A0A0] leading-[1.65]">
                SALAR TECH MEDIA only publishes verified client feedback from completed engagements.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/20 hover:border-[#A5FF00] text-xs font-bold text-white hover:text-[#A5FF00] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
            >
              <span>Start a Project</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-[#0F0F0F] p-8 sm:p-12">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex items-center justify-between gap-4 mb-6">
                  <div className="flex items-center gap-1" aria-label={`Rated ${active.rating} out of 5`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < active.rating
                            ? 'text-[#A5FF00] fill-[#A5FF00]'
                            : 'text-white/20'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-mono text-[#A0A0A0]">
                    {active.service} · {activeIndex + 1} / {items.length}
                  </span>
                </div>

                <blockquote className="font-display text-xl sm:text-3xl font-semibold tracking-[-0.02em] text-white leading-[1.35] max-w-4xl">
                  &ldquo;{active.review}&rdquo;
                </blockquote>

                <div className="mt-8 pt-6 border-t border-white/10 flex items-center gap-4">
                  {active.avatarUrl ? (
                    <img
                      src={active.avatarUrl}
                      alt={active.clientName}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-full object-cover border border-white/15"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-[#A5FF00]/15 border border-[#A5FF00]/40 text-[#A5FF00] font-display font-bold flex items-center justify-center text-sm">
                      {active.clientName.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <p className="font-display text-base font-bold text-white">
                      {active.clientName}
                    </p>
                    <p className="text-xs text-[#A0A0A0] mt-0.5">
                      {active.role ? `${active.role}, ` : ''}
                      {active.company}
                    </p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
}
