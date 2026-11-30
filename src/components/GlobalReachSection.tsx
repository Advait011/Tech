import { motion } from 'motion/react';
import { useCms } from '../context/CmsContext';

export function GlobalReachSection() {
  const { data } = useCms();
  const stats = data.settings.stats || [];

  return (
    <section className="py-20 sm:py-28 bg-[#080808] border-b border-white/10">
      <div className="max-w-[1200px] mx-auto px-6 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#A5FF00] mb-4">
              Strategy Meets Creativity
            </p>
            <h2
              className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white leading-[1.08]"
              style={{ textWrap: 'balance' }}
            >
              Built for modern brands demanding measurable craft.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base text-[#A0A0A0] leading-[1.65]">
              SALAR TECH MEDIA unites strategy-driven design, high-speed web engineering, and performance marketing into one connected digital ecosystem built to scale ambitious businesses.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-white/10 rounded-2xl overflow-hidden bg-[#0E0E0E]">
          {stats.map((stat, idx) => (
            <motion.div
              key={stat.id || idx}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="p-7 sm:p-8 border-b sm:border-b-0 sm:border-r border-white/10 last:border-b-0 last:border-r-0 flex flex-col justify-between min-h-[190px]"
            >
              <p className="font-mono text-3xl sm:text-4xl font-medium tracking-tight text-white tabular-nums">
                {stat.value}
              </p>
              <div className="mt-8">
                <p className="font-display text-base font-semibold text-white">
                  {stat.label}
                </p>
                {stat.note && (
                  <p className="mt-1 text-xs text-[#A0A0A0] leading-relaxed">
                    {stat.note}
                  </p>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
