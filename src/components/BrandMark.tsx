interface BrandMarkProps {
  brandName?: string;
  logoImageUrl?: string;
  compact?: boolean;
}

export function BrandMark({
  brandName = 'SALAR TECH MEDIA',
  logoImageUrl = '',
  compact = false,
}: BrandMarkProps) {
  if (logoImageUrl) {
    return (
      <span className="inline-flex items-center gap-3 whitespace-nowrap shrink-0">
        <img
          src={logoImageUrl}
          alt={brandName}
          referrerPolicy="no-referrer"
          className="h-8 w-auto max-w-[160px] object-contain"
        />
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-3 whitespace-nowrap shrink-0">
      {/* SALAR TECH MEDIA Neon Lime Broken Rounded-Square S Emblem */}
      <svg
        width={compact ? 30 : 34}
        height={compact ? 30 : 34}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_0_9px_rgba(165,255,0,0.52)]"
      >
        {/* Top-left, top, and top-right broken frame arc */}
        <path
          d="M5.5 27.2V16C5.5 10.201 10.201 5.5 16 5.5H32C37.799 5.5 42.5 10.201 42.5 16V16.8"
          stroke="#9BFF00"
          strokeWidth="4.3"
          strokeLinecap="butt"
          strokeLinejoin="round"
        />
        {/* Bottom-right, bottom, and bottom-left broken frame arc (180° symmetric) */}
        <path
          d="M42.5 20.8V32C42.5 37.799 37.799 42.5 32 42.5H16C10.201 42.5 5.5 37.799 5.5 32V31.2"
          stroke="#9BFF00"
          strokeWidth="4.3"
          strokeLinecap="butt"
          strokeLinejoin="round"
        />
        {/* Centered geometric rounded S monogram */}
        <path
          d="M32.5 15.8H20.8C18.149 15.8 16 17.636 16 19.9C16 22.164 18.149 24 20.8 24H27.2C29.851 24 32 25.836 32 28.1C32 30.364 29.851 32.2 27.2 32.2H15.5"
          stroke="#9BFF00"
          strokeWidth="4.3"
          strokeLinecap="butt"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={`font-display font-bold uppercase tracking-[0.07em] text-white drop-shadow-[0_1px_10px_rgba(255,255,255,0.12)] ${
          compact ? 'text-[13px] sm:text-sm' : 'text-[13px] sm:text-[15px]'
        }`}
      >
        {brandName}
      </span>
    </span>
  );
}
