import { useState } from 'react';
import { Gamepad2 } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0E172A] via-[#13203B] to-[#070D19] text-[#94A8C7] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Gamepad2 className="w-10 h-10 text-[#007FFF] mb-2" aria-hidden="true" />
        <span className="text-sm font-bold text-[#F1F6FF]">
          {fallbackTitle || alt}
        </span>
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
