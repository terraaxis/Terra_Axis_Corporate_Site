import { useState } from 'react';
import { DynamicIcon } from './DynamicIcon';

interface MediaSlotProps {
  src?: string;
  alt: string;
  slot?: string;
  iconName?: string;
  label?: string;
  aspectClass?: string;
  className?: string;
  eager?: boolean;
  toneClass?: string;
}

/**
 * Resilient local media slot. Displays a real photograph when available;
 * otherwise renders a refined, branded architectural tinted panel with an icon
 * and clean title so no broken image frame ever appears.
 */
export function MediaSlot({
  src,
  alt,
  slot,
  iconName = 'globe2',
  label,
  aspectClass = 'aspect-[4/3]',
  className = '',
  eager = false,
  toneClass = 'bg-[#EAF2F2] text-[#004E54]',
}: MediaSlotProps) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <div
        className={`relative overflow-hidden bg-[#F2F6F6] ${aspectClass} ${className}`}
        data-media-slot={slot}
      >
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding={eager ? 'sync' : 'async'}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden border border-[#E1E6E8] p-6 text-center ${toneClass} ${aspectClass} ${className}`}
      data-media-slot={slot}
      role="img"
      aria-label={alt}
    >
      {/* Subtle geometric globe-axis motif echoing the brand mark */}
      <svg
        viewBox="0 0 240 240"
        className="pointer-events-none absolute -right-12 -bottom-12 h-56 w-56 opacity-[0.09]"
        fill="none"
        stroke="currentColor"
        aria-hidden="true"
      >
        <circle cx="120" cy="120" r="88" strokeWidth="1.25" />
        <ellipse cx="120" cy="120" rx="46" ry="88" strokeWidth="1" />
        <ellipse cx="120" cy="120" rx="88" ry="34" strokeWidth="1" />
        <line x1="20" y1="120" x2="220" y2="120" strokeWidth="1" />
        <line x1="120" y1="20" x2="120" y2="220" strokeWidth="1" />
      </svg>

      <div className="relative z-10 flex flex-col items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-current/20 bg-white/80">
          <DynamicIcon name={iconName} className="h-5 w-5" strokeWidth={1.6} />
        </div>
        <div className="h-px w-8 bg-[#C89211]" aria-hidden="true" />
        <span className="max-w-[200px] font-display text-sm font-semibold tracking-tight text-[#172227]">
          {label || alt}
        </span>
      </div>
    </div>
  );
}
