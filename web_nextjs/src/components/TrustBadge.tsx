'use client';

import React from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ClipboardList,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import type { AchievementStatus, FormCheckTrustTag } from '@/lib/types';

export type TrustBadgeValue = AchievementStatus | FormCheckTrustTag;

interface TrustBadgeProps {
  value: TrustBadgeValue;
  className?: string;
}

const BADGE_CONFIG: Record<
  TrustBadgeValue,
  {
    label: string;
    classes: string;
    Icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  }
> = {
  self_reported: {
    label: 'Self-Reported',
    classes:
      'bg-[#EEF2F5] text-[#4D6670] dark:bg-[#232A30] dark:text-[#B8C7D1]',
    Icon: ClipboardList,
  },
  coach_verified: {
    label: 'Coach-Verified',
    classes:
      'bg-[#E6F3F5] text-[#0E7C8B] dark:bg-[#0D2E33] dark:text-[#5FD1DF]',
    Icon: ShieldCheck,
  },
  organizer_verified: {
    label: 'Organizer-Verified',
    classes:
      'bg-[#FEF08A] text-[#92400E] dark:bg-[#FEF08A] dark:text-[#1F0A0C]',
    Icon: Award,
  },
  self_submitted: {
    label: 'Self-Submitted',
    classes:
      'bg-[#EEF2F5] text-[#4D6670] dark:bg-[#232A30] dark:text-[#B8C7D1]',
    Icon: UserCheck,
  },
  coach_witnessed: {
    label: 'Coach-Witnessed',
    classes:
      'bg-[#EEF6EC] text-[#166534] dark:bg-[#0F2E1E] dark:text-[#4ADE80]',
    Icon: CheckCircle2,
  },
};

export function TrustBadge({ value, className = '' }: TrustBadgeProps) {
  const { label, classes, Icon } = BADGE_CONFIG[value];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-label text-xs font-semibold whitespace-nowrap shrink-0 ${classes} ${className}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
      <span>{label}</span>
    </span>
  );
}

export function OutdatedClipBadge({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] text-[#B45309] dark:bg-[#33270B] dark:text-[#FBBF24] px-2.5 py-1 font-label text-xs font-semibold whitespace-nowrap shrink-0 ${className}`}
    >
      <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden />
      <span>Outdated — re-check recommended</span>
    </span>
  );
}
