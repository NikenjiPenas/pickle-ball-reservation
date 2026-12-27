import { useState } from 'react';

interface MediaImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function MediaImage({ src, alt, className = '', fallbackLabel }: MediaImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#E8F0EC] text-[#1B4D3E] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          width="40"
          height="40"
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
          className="mb-2 opacity-70"
        >
          <rect x="4" y="8" width="32" height="24" rx="2" stroke="currentColor" strokeWidth="1.5" />
          <line x1="20" y1="8" x2="20" y2="32" stroke="currentColor" strokeWidth="1.5" />
          <line x1="12" y1="8" x2="12" y2="32" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 2" />
          <line x1="28" y1="8" x2="28" y2="32" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 2" />
          <line x1="4" y1="20" x2="12" y2="20" stroke="currentColor" strokeWidth="1.2" />
          <line x1="28" y1="20" x2="36" y2="20" stroke="currentColor" strokeWidth="1.2" />
        </svg>
        <span className="text-xs font-medium text-[#1B4D3E]/80">{fallbackLabel || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
