'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { RiskLevel } from '@/lib/kinetiq-data';

interface GaitOverlayProps {
  imageSrc?: string;
  videoSrc?: string | null;
  alt: string;
  overlayLabel: string;
  riskLevel?: RiskLevel;
  showLandmarks?: boolean;
  compact?: boolean;
}

export function GaitOverlay({
  imageSrc = '/images/track_gait_frame.jpg',
  videoSrc,
  alt,
  overlayLabel,
  riskLevel = 'Optimal',
  showLandmarks = true,
  compact = false,
}: GaitOverlayProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const footDotColor =
    riskLevel === 'High Risk'
      ? '#EF4444'
      : riskLevel === 'Caution'
      ? '#F59E0B'
      : '#4ADE80';

  const isBlobImage = imageSrc.startsWith('blob:');

  return (
    <div
      className={`relative w-full ${
        compact ? 'aspect-[16/10]' : 'aspect-[16/9]'
      } rounded-lg overflow-hidden border border-light-outline dark:border-dark-outline bg-dark-surface`}
    >
      {videoSrc ? (
        <video
          src={videoSrc}
          controls
          playsInline
          muted
          loop
          className="w-full h-full object-cover"
        />
      ) : !imgFailed ? (
        isBlobImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageSrc}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <Image
            src={imageSrc}
            alt={alt}
            fill
            sizes="(max-width: 1024px) 100vw, 60vw"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="object-cover object-center"
          />
        )
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-light-primary/20 via-dark-surface to-dark-surface-container text-dark-on-surface-variant p-6 text-center">
          <span className="font-headline text-sm font-semibold text-dark-on-surface">
            Side-View Track Gait Frame
          </span>
          <span className="font-body text-xs mt-1">
            2D pose landmark visualization active
          </span>
        </div>
      )}

      {/* Subtle bottom contrast scrim for readable overlay metric */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/30 to-transparent"
      />

      {showLandmarks && !videoSrc && (
        <svg
          viewBox="0 0 320 180"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          {/* Trunk & Head */}
          <line
            x1="154"
            y1="27"
            x2="158"
            y2="46"
            stroke="#FEF08A"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.9"
          />
          <line
            x1="158"
            y1="46"
            x2="164"
            y2="83"
            stroke="#FEF08A"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Lead Arm */}
          <polyline
            fill="none"
            stroke="#FEF08A"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.85"
            points="158,46 142,60 133,41"
          />

          {/* Trail Arm */}
          <polyline
            fill="none"
            stroke="#F59E0B"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.8"
            points="158,46 184,52 197,67"
          />

          {/* Lead Leg */}
          <polyline
            fill="none"
            stroke="#FEF08A"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            points="164,83 127,98 133,134 125,135"
          />

          {/* Trail Leg */}
          <polyline
            fill="none"
            stroke="#F59E0B"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            points="164,83 193,118 226,146 227,152"
          />

          {/* Reference vertical plumb line at hip */}
          <line
            x1="164"
            y1="38"
            x2="164"
            y2="148"
            stroke="#FFFFFF"
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.45"
          />

          {/* Landmark Joints */}
          <circle cx="154" cy="27" r="3.2" fill="#FEF08A" stroke="#140507" strokeWidth="1" />
          <circle cx="158" cy="46" r="3.6" fill="#FEF08A" stroke="#140507" strokeWidth="1" />
          <circle cx="164" cy="83" r="4" fill="#FEF08A" stroke="#140507" strokeWidth="1" />
          <circle cx="127" cy="98" r="3.8" fill="#FEF08A" stroke="#140507" strokeWidth="1" />
          <circle cx="133" cy="134" r="3.8" fill="#4ADE80" stroke="#140507" strokeWidth="1" />
          <circle cx="193" cy="118" r="3.8" fill="#F59E0B" stroke="#140507" strokeWidth="1" />
          <circle cx="226" cy="146" r="4.6" fill={footDotColor} stroke="#140507" strokeWidth="1.2" />
        </svg>
      )}

      <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded bg-dark-surface/85 backdrop-blur-xs text-dark-on-surface font-mono text-xs font-semibold tabular-nums">
        {overlayLabel}
      </div>
    </div>
  );
}
