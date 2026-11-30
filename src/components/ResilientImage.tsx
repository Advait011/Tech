import { useState } from 'react';
import { Layers } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackSubtitle?: string;
  aspectClass?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'SALAR TECH MEDIA',
  fallbackSubtitle = 'Creative Digital Studio',
  aspectClass = '',
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#141414] text-[#A0A0A0] p-8 text-center ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <Layers className="w-6 h-6 mb-3 text-[#A5FF00]/70" strokeWidth={1.5} />
        <p className="font-display text-sm font-semibold text-white">{fallbackTitle}</p>
        <p className="text-xs text-[#A0A0A0] mt-1">{fallbackSubtitle}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
