import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, label, summary';

export function CursorGlow() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);
  const visibleRef = useRef(false);

  // Exact zero-lag coordinates for the crisp neon-green cursor point
  const dotX = useMotionValue(-100);
  const dotY = useMotionValue(-100);

  // Smooth spring ring trailing just behind the green point
  const ringX = useSpring(dotX, { stiffness: 320, damping: 28, mass: 0.35 });
  const ringY = useSpring(dotY, { stiffness: 320, damping: 28, mass: 0.35 });

  // Soft ambient glow trailing gently in the background
  const glowX = useSpring(-400, { stiffness: 150, damping: 28, mass: 0.5 });
  const glowY = useSpring(-400, { stiffness: 150, damping: 28, mass: 0.5 });

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);
    document.documentElement.classList.add('custom-cursor-active');

    const handleMove = (e: MouseEvent) => {
      dotX.set(e.clientX);
      dotY.set(e.clientY);
      glowX.set(e.clientX - 180);
      glowY.set(e.clientY - 180);

      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }

      const target = e.target instanceof Element ? e.target : null;
      const isInteractive = Boolean(target?.closest(INTERACTIVE_SELECTOR));
      setHovering(isInteractive);
    };

    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);
    const handleLeave = () => {
      visibleRef.current = false;
      setVisible(false);
      setPressed(false);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mousedown', handleDown, { passive: true });
    window.addEventListener('mouseup', handleUp, { passive: true });
    document.addEventListener('mouseenter', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      document.documentElement.classList.remove('custom-cursor-active');
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      document.removeEventListener('mouseenter', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [dotX, dotY, glowX, glowY]);

  if (!enabled) return null;

  return (
    <>
      {/* Soft atmospheric background glow */}
      <motion.div
        aria-hidden="true"
        style={{ x: glowX, y: glowY }}
        animate={{ opacity: visible ? 1 : 0 }}
        transition={{ duration: 0.25 }}
        className="pointer-events-none fixed top-0 left-0 z-30 w-[360px] h-[360px] rounded-full bg-[radial-gradient(circle,rgba(165,255,0,0.12)_0%,rgba(165,255,0,0.03)_40%,transparent_72%)] blur-2xl"
      />

      {/* Smooth trailing neon-green ring */}
      <motion.div
        aria-hidden="true"
        style={{ x: ringX, y: ringY, translateX: '-50%', translateY: '-50%' }}
        animate={{
          opacity: visible ? (hovering ? 0.9 : 0.45) : 0,
          scale: pressed ? 0.8 : hovering ? 1.45 : 1,
        }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none fixed top-0 left-0 z-[9998] w-7 h-7 rounded-full border border-[#A5FF00]/85"
      />

      {/* Precision solid neon-green cursor point */}
      <motion.div
        aria-hidden="true"
        style={{ x: dotX, y: dotY, translateX: '-50%', translateY: '-50%' }}
        animate={{
          opacity: visible ? 1 : 0,
          scale: pressed ? 0.75 : hovering ? 1.25 : 1,
        }}
        transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none fixed top-0 left-0 z-[9999] w-2.5 h-2.5 rounded-full bg-[#A5FF00] ring-1 ring-black/25 shadow-[0_0_12px_rgba(165,255,0,0.9)]"
      />
    </>
  );
}
