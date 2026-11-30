import { useCms } from '../context/CmsContext';

const CAPABILITY_MARQUEE = [
  'WEBSITE ARCHITECTURE',
  'BRAND IDENTITY SYSTEMS',
  'MOTION DIRECTION',
  'PERFORMANCE MEDIA',
  'MOBILE APPLICATIONS',
  'TECHNICAL SEO',
  'CREATIVE CAMPAIGNS',
  'SOCIAL SYSTEMS',
];

export function ClientLogos() {
  const { data } = useCms();
  const hasLogos = data.clientLogos.length > 0;

  return (
    <section
      aria-label={hasLogos ? 'Client Partners' : 'Studio Disciplines'}
      className="py-12 sm:py-16 bg-[#080808] border-y border-white/10 overflow-hidden"
    >
      <div className="max-w-[1200px] mx-auto px-6 sm:px-8 mb-8 flex items-center justify-between gap-4">
        <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#A0A0A0]">
          {hasLogos
            ? 'Trusted By Forward-Thinking Teams'
            : 'Core Capabilities Across Every Digital Channel'}
        </p>
      </div>

      <div className="relative w-full overflow-hidden">
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-24 sm:w-40 bg-gradient-to-r from-[#080808] to-transparent z-10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-24 sm:w-40 bg-gradient-to-l from-[#080808] to-transparent z-10"
          aria-hidden="true"
        />

        <div className="animate-marquee items-center">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-12 sm:gap-16 pr-12 sm:pr-16">
              {hasLogos
                ? data.clientLogos.map((logo) => (
                    <div
                      key={`${dup}-${logo.id}`}
                      className="flex items-center justify-center shrink-0 opacity-75 hover:opacity-100 transition-opacity"
                    >
                      {logo.logoUrl ? (
                        <img
                          src={logo.logoUrl}
                          alt={logo.name}
                          referrerPolicy="no-referrer"
                          className="h-8 sm:h-10 w-auto max-w-[150px] object-contain grayscale brightness-200 hover:grayscale-0 transition-all"
                        />
                      ) : (
                        <span className="font-display text-lg sm:text-xl font-bold tracking-[-0.02em] text-white/80 whitespace-nowrap">
                          {logo.name}
                        </span>
                      )}
                    </div>
                  ))
                : CAPABILITY_MARQUEE.map((item) => (
                    <div
                      key={`${dup}-${item}`}
                      className="flex items-center gap-12 sm:gap-16 shrink-0"
                    >
                      <span className="font-display text-base sm:text-xl font-bold tracking-[0.06em] text-white/70 whitespace-nowrap">
                        {item}
                      </span>
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-[#A5FF00]/70 shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                  ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
