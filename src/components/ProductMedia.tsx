import { useState } from 'react';
import { Package } from 'lucide-react';
import type { Product } from '../types/store';

interface ProductMediaProps {
  product: Pick<Product, 'name' | 'image' | 'imageAlt' | 'artwork'>;
  className?: string;
}

function SketchbookArtwork({ label }: { label: string }) {
  return (
    <div
      role="img"
      aria-label={label}
      className="relative w-full h-full flex items-center justify-center overflow-hidden bg-light-surface-container-low"
      style={{
        backgroundImage:
          'radial-gradient(circle at 24% 18%, #FFFFFF 0%, #F2F4F1 58%, #E7EAE5 100%)',
      }}
    >
      <svg
        viewBox="0 0 320 320"
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <filter id="bookShadow" x="-20%" y="-20%" width="150%" height="150%">
            <feDropShadow dx="8" dy="14" stdDeviation="10" floodColor="#191C1B" floodOpacity="0.14" />
          </filter>
          <filter id="penShadow" x="-20%" y="-20%" width="160%" height="160%">
            <feDropShadow dx="4" dy="8" stdDeviation="4" floodColor="#191C1B" floodOpacity="0.16" />
          </filter>
          <linearGradient id="linenCover" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7C988A" />
            <stop offset="55%" stopColor="#668274" />
            <stop offset="100%" stopColor="#4F6B5D" />
          </linearGradient>
          <linearGradient id="spineShade" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3B5347" />
            <stop offset="45%" stopColor="#587466" />
            <stop offset="100%" stopColor="#466053" />
          </linearGradient>
          <linearGradient id="brassPen" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9E7E46" />
            <stop offset="35%" stopColor="#DEC389" />
            <stop offset="70%" stopColor="#B8975A" />
            <stop offset="100%" stopColor="#7A5F30" />
          </linearGradient>
          <pattern id="linenWeave" width="6" height="6" patternUnits="userSpaceOnUse">
            <path d="M0 3H6M3 0V6" stroke="#FFFFFF" strokeOpacity="0.06" strokeWidth="0.6" />
          </pattern>
        </defs>

        {/* Subtle sunlit cast band */}
        <path d="M0 0 L190 0 L110 320 L0 320 Z" fill="#FFFFFF" fillOpacity="0.32" />

        {/* Closed cloth-bound sketchbook group */}
        <g transform="rotate(-7 148 160)" filter="url(#bookShadow)">
          {/* Exposed ivory page block */}
          <rect x="78" y="64" width="150" height="202" rx="4" fill="#F3EFE4" />
          <line x1="223" y1="68" x2="223" y2="262" stroke="#D9D2C0" strokeWidth="1" />
          <line x1="220" y1="68" x2="220" y2="262" stroke="#E4DEC9" strokeWidth="1" />
          <rect x="82" y="261" width="142" height="6" rx="1.5" fill="#E6E0D0" />

          {/* Woven terracotta bookmark ribbon */}
          <path d="M168 260 L175 294 L169 289 L163 294 L161 260 Z" fill="#9E4229" />

          {/* Linen hardcover */}
          <rect x="74" y="56" width="150" height="205" rx="4" fill="url(#linenCover)" />
          <rect x="74" y="56" width="150" height="205" rx="4" fill="url(#linenWeave)" />

          {/* Bookcloth spine */}
          <rect x="74" y="56" width="22" height="205" rx="3" fill="url(#spineShade)" />
          <line x1="97" y1="56" x2="97" y2="261" stroke="#354C40" strokeOpacity="0.45" strokeWidth="1.2" />

          {/* Blind-debossed frame */}
          <rect
            x="114"
            y="84"
            width="92"
            height="120"
            rx="1.5"
            fill="none"
            stroke="#3C5448"
            strokeOpacity="0.4"
            strokeWidth="1.2"
          />
          <rect
            x="115.2"
            y="85.2"
            width="89.6"
            height="117.6"
            rx="1"
            fill="none"
            stroke="#A5BDB0"
            strokeOpacity="0.28"
            strokeWidth="0.8"
          />

          {/* Cream tipped-in cover plate */}
          <rect x="128" y="106" width="64" height="44" rx="1" fill="#F4F1E8" fillOpacity="0.92" />
          <line x1="140" y1="122" x2="180" y2="122" stroke="#668274" strokeOpacity="0.5" strokeWidth="1.2" />
          <line x1="146" y1="131" x2="174" y2="131" stroke="#668274" strokeOpacity="0.35" strokeWidth="1" />
        </g>

        {/* Brushed brass pen resting beside sketchbook */}
        <g transform="rotate(14 252 168)" filter="url(#penShadow)">
          <rect x="245" y="76" width="11" height="162" rx="5.5" fill="url(#brassPen)" />
          <rect x="245" y="122" width="11" height="2.2" fill="#6F562A" fillOpacity="0.55" />
          <path d="M245 230 L250.5 256 L256 230 Z" fill="#C9A86A" />
          <path d="M249.4 249 L250.5 256 L251.6 249 Z" fill="#2A2B2A" />
          {/* Pocket clip */}
          <rect x="256" y="88" width="2.4" height="36" rx="1.2" fill="#B59557" />
        </g>
      </svg>
    </div>
  );
}

export function ProductMedia({ product, className = '' }: ProductMediaProps) {
  const [hasError, setHasError] = useState(false);

  if (product.artwork === 'sketchbook' || !product.image) {
    return <SketchbookArtwork label={product.imageAlt} />;
  }

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={product.imageAlt}
        className={`w-full h-full flex flex-col items-center justify-center gap-2 bg-light-surface-container-low text-light-on-surface-variant p-4 text-center ${className}`}
      >
        <Package className="w-7 h-7 opacity-60" aria-hidden="true" />
        <span className="font-label text-xs text-light-on-surface-variant">{product.name}</span>
      </div>
    );
  }

  return (
    <img
      src={product.image}
      alt={product.imageAlt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
