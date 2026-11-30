import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { useRouter } from '../hooks/useRouter';
import { ResilientImage } from './ResilientImage';

interface ServicesSectionProps {
  compactHeader?: boolean;
}

export function ServicesSection({ compactHeader = false }: ServicesSectionProps) {
  const { data } = useCms();
  const { navigate } = useRouter();

  return (
    <section id="services" className="py-24 sm:py-32 bg-[#080808] border-b border-white/10">
      <div className="max-w-[1200px] mx-auto px-6 sm:px-8">
        {!compactHeader && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-16">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#A5FF00] mb-4">
                Services
              </p>
              <h2
                className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white leading-[1.08]"
                style={{ textWrap: 'balance' }}
              >
                Six creative disciplines engineered under one roof.
              </h2>
            </div>
            <div className="lg:col-span-5 flex lg:justify-end">
              <button
                type="button"
                onClick={() => navigate('/services')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-[#A5FF00] border-b border-white/30 hover:border-[#A5FF00] pb-1 transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>View All Services</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.services.map((service, idx) => (
            <motion.article
              key={service.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => navigate(`/services/${service.slug}`)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate(`/services/${service.slug}`);
                }
              }}
              className="group relative rounded-2xl bg-[#101010] border border-white/10 hover:border-[#A5FF00]/60 overflow-hidden flex flex-col justify-between transition-colors duration-200 cursor-pointer"
            >
              <div>
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#151515] border-b border-white/10">
                  <ResilientImage
                    src={service.imageUrl}
                    alt={service.title}
                    fallbackTitle={service.title}
                    fallbackSubtitle="SALAR TECH MEDIA"
                    className="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-[1.04] transition-all duration-500 ease-out"
                  />
                </div>

                <div className="p-7">
                  <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[#A0A0A0] mb-4">
                    <span className="text-[#A5FF00]">{service.numberLabel}.</span>
                    <span>{service.timeline}</span>
                  </div>

                  <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-white group-hover:text-[#A5FF00] transition-colors leading-snug">
                    {service.title}
                  </h3>

                  <p className="mt-3 text-sm text-[#A0A0A0] leading-[1.65]">
                    {service.shortDescription}
                  </p>
                </div>
              </div>

              <div className="px-7 pb-7 pt-3 flex items-center justify-between border-t border-white/[0.06]">
                <span className="text-xs font-semibold tracking-[0.06em] uppercase text-white/80 group-hover:text-white transition-colors">
                  Explore Service
                </span>
                <span className="w-9 h-9 rounded-full border border-white/15 group-hover:border-[#A5FF00] group-hover:bg-[#A5FF00] text-white group-hover:text-[#111111] flex items-center justify-center transition-all duration-200">
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
