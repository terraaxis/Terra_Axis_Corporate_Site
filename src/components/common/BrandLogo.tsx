import { useState } from 'react';
import { LOGO_PATHS } from '../../config/company';

interface BrandLogoProps {
  className?: string;
  alt?: string;
  /** Keep logo strictly unaltered with no CSS filters, cropping, or shadows */
  heightClass?: string;
}

export function BrandLogo({
  className = '',
  alt = 'Terra Axis Group',
  heightClass = 'h-10',
}: BrandLogoProps) {
  const [src, setSrc] = useState<string>(LOGO_PATHS.light);

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => {
        if (src !== LOGO_PATHS.fallback) {
          setSrc(LOGO_PATHS.fallback);
        }
      }}
      className={`${heightClass} w-auto object-contain select-none ${className}`}
    />
  );
}
