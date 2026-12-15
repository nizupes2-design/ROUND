import { useState } from 'react';
import { Shirt } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'eager' | 'lazy';
  draggable?: boolean;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'ROUND Garment',
  loading = 'eager',
  draggable = false,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#FFFFFF] via-[#F4F4F7] to-[#EAEAEF] text-[#111113]/55 select-none p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Shirt className="w-10 h-10 stroke-[1.3] text-[#E61919]/70 mb-3" aria-hidden="true" />
        <span className="text-xs font-medium tracking-wide text-[#111113]/70">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      draggable={draggable}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
