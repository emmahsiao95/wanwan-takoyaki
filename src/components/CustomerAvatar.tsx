import React, { useState } from 'react';
import { User } from 'lucide-react';

interface CustomerAvatarProps {
  src: string;
  alt: string;
  sizeClass?: string;
}

export function CustomerAvatar({
  src,
  alt,
  sizeClass = 'w-12 h-12',
}: CustomerAvatarProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${sizeClass} rounded-full bg-[#F2E9DE] border border-[#E5D9C8] flex items-center justify-center text-[#9E3304] shrink-0`}
        aria-label={alt}
      >
        <User className="w-1/2 h-1/2" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} rounded-full object-cover border border-[#E5D9C8] bg-[#F2E9DE] shrink-0`}
    />
  );
}
