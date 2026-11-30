import { motion } from 'motion/react';
import { useCms } from '../context/CmsContext';
import { useRouter } from '../hooks/useRouter';
import { BackgroundVideo } from './BackgroundVideo';

interface HeroSectionProps {
  heroVideoUrl?: string;
}

export function HeroSection({ heroVideoUrl }: HeroSectionProps) {
  const { data } = useCms();
  const { navigate } = useRouter();
  const { settings } = data;

  const headlineLines = settings.heroHeadline.split('\n');
  const resolvedVideoUrl =
    heroVideoUrl ||
    settings.heroVideoUrl ||
    'https://brandyfy.in/storage/2026/08/brandyfyhero.mp4';

  return (
    <section
      id="hero"
      className="relative w-full min-h-screen flex flex-col items-center justify-center px-6 pt-32 pb-20 overflow-hidden bg-[#080808]"
    >
      <BackgroundVideo
        videoUrl={resolvedVideoUrl}
        fallbackImage={settings.heroFallbackImage}
      />

      <div className="relative z-10 w-full max-w-[1450px] mx-auto text-center flex flex-col items-center">
        <motion.h1
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="font-display font-bold tracking-[-0.04em] text-white leading-[1.03] max-w-[1400px] drop-shadow-[0_6px_28px_rgba(0,0,0,0.75)]"
          style={{
            fontSize: 'clamp(2.85rem, 7.2vw, 6.75rem)',
            textWrap: 'balance',
          }}
        >
          {headlineLines.map((line, i) => (
            <span key={i} className="block">
              {line}
            </span>
          ))}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          className="mt-7 sm:mt-9 text-base sm:text-[20px] font-medium text-white/95 leading-[1.55] max-w-2xl drop-shadow-[0_2px_16px_rgba(0,0,0,0.8)]"
        >
          {settings.heroSubheadline}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.26, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 sm:mt-12"
        >
          <button
            type="button"
            onClick={() => navigate('/contact')}
            className="inline-flex items-center justify-center min-w-[258px] h-[54px] px-9 rounded-full bg-[#A5FF00] text-[#111111] font-display text-sm font-extrabold tracking-[0.06em] shadow-[0_0_36px_rgba(165,255,0,0.38)] hover:shadow-[0_0_52px_rgba(165,255,0,0.58)] hover:scale-[1.03] active:scale-[0.99] transition-all duration-200 whitespace-nowrap cursor-pointer"
          >
            {settings.heroCtaText || 'START A PROJECT'}
          </button>
        </motion.div>
      </div>
    </section>
  );
}
