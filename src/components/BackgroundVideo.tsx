import { useEffect, useRef, useState } from 'react';
import defaultPosterImage from '../assets/images/hero_reel_neon_studio_1795371930335.jpg';

interface BackgroundVideoProps {
  videoUrl: string;
  fallbackImage: string;
}

const LOCAL_FALLBACK_VIDEO = '/media/hero-showreel.mp4';

export function BackgroundVideo({ videoUrl, fallbackImage }: BackgroundVideoProps) {
  const [sourceIndex, setSourceIndex] = useState(0);
  const [videoReady, setVideoReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const posterImage =
    fallbackImage && !fallbackImage.startsWith('/src/assets/')
      ? fallbackImage
      : defaultPosterImage;

  // Ordered playback candidates: requested/CMS video first, local self-hosted showreel fallback second
  const primaryUrl = (videoUrl || '').trim() || 'https://brandyfy.in/storage/2026/08/brandyfyhero.mp4';
  const sources =
    primaryUrl === LOCAL_FALLBACK_VIDEO
      ? [LOCAL_FALLBACK_VIDEO]
      : [primaryUrl, LOCAL_FALLBACK_VIDEO];

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    setSourceIndex(0);
    setVideoReady(false);
  }, [primaryUrl]);

  const activeVideoSrc = sourceIndex < sources.length ? sources[sourceIndex] : '';
  const showVideo = Boolean(activeVideoSrc) && !reducedMotion;

  useEffect(() => {
    const el = videoRef.current;
    if (!showVideo || !el) return;
    el.defaultMuted = true;
    el.muted = true;
    el.play().catch(() => {
      // Browser autoplay restriction handled smoothly by poster image beneath
    });
  }, [showVideo, activeVideoSrc]);

  const handleVideoError = () => {
    setVideoReady(false);
    setSourceIndex((prev) => prev + 1);
  };

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#080808]" aria-hidden="true">
      {/* Crisp poster backdrop while video buffers or under reduced-motion */}
      <img
        src={posterImage}
        alt=""
        referrerPolicy="no-referrer"
        className={`absolute inset-0 w-full h-full object-cover brightness-[0.85] contrast-[1.04] transition-opacity duration-700 ${
          showVideo && videoReady ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Crystal-clear full-bleed looping hero video */}
      {showVideo && (
        <video
          ref={videoRef}
          key={activeVideoSrc}
          poster={posterImage}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          onCanPlay={() => setVideoReady(true)}
          onLoadedData={() => setVideoReady(true)}
          onError={handleVideoError}
          className={`absolute inset-0 w-full h-full object-cover brightness-[0.9] contrast-[1.04] will-change-transform transition-opacity duration-700 ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <source src={activeVideoSrc} type="video/mp4" />
        </video>
      )}

      {/* Light edge-only scrim so the full video stays clear while blending cleanly into the next section */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#080808]/35 via-transparent to-[#080808]" />
    </div>
  );
}
