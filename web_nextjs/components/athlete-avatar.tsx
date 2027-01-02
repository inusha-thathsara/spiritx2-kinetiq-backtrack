'use client';

import React, { useState } from 'react';
import Image from 'next/image';

interface AthleteAvatarProps {
  src?: string;
  alt: string;
  initials: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-10 h-10 text-xs',
  md: 'w-12 h-12 text-sm',
  lg: 'w-14 h-14 text-base',
};

const SIZE_PX: Record<'sm' | 'md' | 'lg', number> = {
  sm: 40,
  md: 48,
  lg: 56,
};

export function AthleteAvatar({
  src,
  alt,
  initials,
  size = 'sm',
}: AthleteAvatarProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        aria-label={alt}
        className={`${SIZE_CLASSES[size]} rounded-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline flex items-center justify-center font-label font-semibold text-light-primary dark:text-dark-accent-gold shrink-0`}
      >
        {initials}
      </div>
    );
  }

  return (
    <div
      className={`${SIZE_CLASSES[size]} relative rounded-full overflow-hidden border border-light-outline dark:border-dark-outline shrink-0`}
    >
      <Image
        src={src}
        alt={alt}
        width={SIZE_PX[size]}
        height={SIZE_PX[size]}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover object-top"
      />
    </div>
  );
}
