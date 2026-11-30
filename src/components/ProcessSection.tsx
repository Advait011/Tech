import { motion } from 'motion/react';

const PROCESS_STEPS = [
  {
    number: '01',
    title: 'Discover',
    description:
      'Understanding your business goals, target audience, competitor landscape, and core conversion opportunities before writing a single line of code.',
  },
  {
    number: '02',
    title: 'Design',
    description:
      'Crafting the visual direction, UI/UX layouts, typography hierarchy, and strategic branding systems tailored to make your business unmistakable.',
  },
  {
    number: '03',
    title: 'Build',
    description:
      'Developing fast, mobile-responsive websites, custom applications, and clean technical SEO foundations engineered for reliability and speed.',
  },
  {
    number: '04',
    title: 'Grow',
    description:
      'Launching performance marketing, social media campaigns, paid ads, and ongoing optimization to turn digital presence into measurable growth.',
  },
];

export function ProcessSection() {
  return (
    <section id="process" className="py-24 sm:py-32 bg-[#080808] border-b border-white/10">
      <div className="max-w-[1200px] mx-auto px-6 sm:px-8">
        <div className="max-w-2xl mb-16">
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#A5FF00] mb-4">
            Working Process
          </p>
          <h2
            className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white leading-[1.08]"
            style={{ textWrap: 'balance' }}
          >
            From Idea To Execution.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#A0A0A0] leading-[1.65]">
            A structured four-stage roadmap designed to take your brand from initial discovery to scalable digital growth.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PROCESS_STEPS.map((step, idx) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.07, ease: [0.16, 1, 0.3, 1] }}
              className="relative rounded-2xl bg-[#0F0F0F] border border-white/10 p-7 sm:p-8 flex flex-col justify-between hover:border-[#A5FF00]/45 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="font-mono text-sm font-medium text-[#A5FF00] tabular-nums">
                    {step.number}.
                  </span>
                  <span className="h-px flex-1 mx-4 bg-white/10" aria-hidden="true" />
                  <span className="font-mono text-[11px] text-[#A0A0A0] tabular-nums">
                    0{idx + 1} / 04
                  </span>
                </div>

                <h3 className="font-display text-2xl font-bold tracking-[-0.02em] text-white">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm text-[#A0A0A0] leading-[1.65]">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
