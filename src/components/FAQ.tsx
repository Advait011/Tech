import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus, Minus } from 'lucide-react';
import { useCms } from '../context/CmsContext';

export function FAQ() {
  const { data } = useCms();
  const [openIds, setOpenIds] = useState<(string | number)[]>(() =>
    data.faqs[0] ? [data.faqs[0].id] : []
  );
  const [allowMultiple, setAllowMultiple] = useState(false);

  const toggle = (id: string | number) => {
    setOpenIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      return allowMultiple ? [...prev, id] : [id];
    });
  };

  return (
    <section id="faq" className="py-24 sm:py-32 bg-[#080808] border-b border-white/10">
      <div className="max-w-[1200px] mx-auto px-6 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#A5FF00] mb-4">
              Frequently Asked
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-white leading-[1.1]"
              style={{ textWrap: 'balance' }}
            >
              Answers before we begin.
            </h2>
            <p className="mt-4 text-sm text-[#A0A0A0] leading-[1.65]">
              Everything you need to know about our websites, branding, social retainers, SEO, pricing, and delivery timelines.
            </p>

            <button
              type="button"
              onClick={() => setAllowMultiple((prev) => !prev)}
              className="mt-6 text-xs font-medium text-[#A0A0A0] hover:text-[#A5FF00] transition-colors cursor-pointer"
            >
              Accordion mode: {allowMultiple ? 'Multiple open' : 'Single open'} (Toggle)
            </button>
          </div>

          <div className="lg:col-span-8 divide-y divide-white/10 border-y border-white/10">
            {data.faqs.map((faq) => {
              const isOpen = openIds.includes(faq.id);
              return (
                <div key={faq.id} className="py-5 sm:py-6">
                  <button
                    type="button"
                    onClick={() => toggle(faq.id)}
                    aria-expanded={isOpen}
                    className="w-full flex items-start justify-between gap-6 text-left group cursor-pointer"
                  >
                    <div>
                      <span className="block text-[11px] font-mono text-[#A5FF00]/80 mb-1.5">
                        {faq.category}
                      </span>
                      <span className="font-display text-base sm:text-lg font-semibold text-white group-hover:text-[#A5FF00] transition-colors">
                        {faq.question}
                      </span>
                    </div>
                    <span
                      className={`mt-2 w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                        isOpen
                          ? 'border-[#A5FF00] bg-[#A5FF00] text-[#111111]'
                          : 'border-white/15 text-white group-hover:border-[#A5FF00]'
                      }`}
                    >
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="pt-4 pr-12 text-sm sm:text-[15px] text-[#A0A0A0] leading-[1.7]">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
