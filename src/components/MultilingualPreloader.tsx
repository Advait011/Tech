import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface MultilingualPreloaderProps {
  onComplete: () => void;
}

const GREETINGS = [
  'Hello',
  'Namaste',
  'नमस्ते',
  'नमस्कार',
  'Bonjour',
  'Hola',
  'Ciao',
  'Hallo',
  'こんにちは',
  '你好',
  'Olá',
  'Привет',
  'SALAR',
];

const TOTAL_DURATION_MS = 4500;

export function MultilingualPreloader({ onComplete }: MultilingualPreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [greetingIndex, setGreetingIndex] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setProgress(100);
      setGreetingIndex(GREETINGS.length - 1);
      const t = window.setTimeout(() => {
        setExiting(true);
        window.setTimeout(onComplete, 250);
      }, 350);
      return () => window.clearTimeout(t);
    }

    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const ratio = Math.min(1, elapsed / TOTAL_DURATION_MS);
      const pct = Math.min(100, Math.round(ratio * 100));
      setProgress(pct);

      const nextIndex = Math.min(
        GREETINGS.length - 1,
        Math.floor(ratio * GREETINGS.length)
      );
      setGreetingIndex(nextIndex);

      if (ratio < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setProgress(100);
        setGreetingIndex(GREETINGS.length - 1);
        window.setTimeout(() => {
          setExiting(true);
          window.setTimeout(onComplete, 650);
        }, 260);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {!exiting && (
        <motion.div
          key="salar-preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] w-screen h-screen bg-[#F5F4F0] text-[#111111] flex flex-col items-center justify-center overflow-hidden select-none"
          aria-live="polite"
          aria-label="Loading SALAR TECH MEDIA"
        >
          {/* Centered Multilingual Greeting */}
          <div className="flex items-center justify-center px-6 text-center min-h-[140px]">
            <AnimatePresence mode="wait">
              <motion.span
                key={GREETINGS[greetingIndex]}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="font-display font-bold tracking-[-0.03em] text-[#111111] leading-none"
                style={{ fontSize: 'clamp(3.25rem, 8.2vw, 6.5rem)' }}
              >
                {GREETINGS[greetingIndex]}
              </motion.span>
            </AnimatePresence>
          </div>

          {/* Compact thin horizontal progress line ~48px above bottom edge with plain numeric counter */}
          <div className="fixed bottom-[48px] left-1/2 -translate-x-1/2 flex items-center gap-3.5">
            <div className="relative w-[170px] sm:w-[190px] h-[1.5px] bg-[#111111]/15 overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-[#111111]"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="font-sans text-[11px] font-medium text-[#111111]/65 tabular-nums w-6 text-left">
              {progress}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
