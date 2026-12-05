
import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { resolveImageUrl } from '../utils/imageUrl';

interface ProductVisualProps {
  imageUrl?: string;
  name: string;
  brand?: string;
  category?: string;
  className?: string;
}

export function ProductVisual({
  imageUrl,
  name,
  brand,
  category,
  className = 'w-full h-full',
}: ProductVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  // Convert the stored image path into a valid production URL.
  const resolvedImageUrl = resolveImageUrl(imageUrl);

  if (resolvedImageUrl && !imgFailed) {
    return (
      <img
        src={resolvedImageUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${className} object-cover`}
      />
    );
  }

  // Editorial studio fallback card
  return (
    <div
      className={`${className} bg-[#EFEAE4] flex flex-col items-center justify-center p-4 text-center relative overflow-hidden`}
    >
      <svg
        viewBox="0 0 80 80"
        className="w-12 h-12 text-[#881337]/65 mb-2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
      >
        <rect x="26" y="24" width="28" height="40" rx="6" />
        <path d="M32 24V16h16v8" />
        <path d="M35 12h10" />
        <circle cx="40" cy="44" r="6" />
      </svg>

      <p className="text-[11px] uppercase tracking-[0.14em] text-[#78716C] font-medium truncate max-w-full">
        {brand || category || 'Atelier Edition'}
      </p>

      <p className="font-serif text-xs text-[#292524] mt-0.5 line-clamp-2 max-w-[160px]">
        {name}
      </p>

      <Sparkles
        className="w-3 h-3 text-[#881337]/30 absolute top-3 right-3"
        aria-hidden="true"
      />
    </div>
  );
}
