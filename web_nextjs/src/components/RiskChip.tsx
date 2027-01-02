'use client';

import React from 'react';
import { AlertOctagon, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { RiskZone } from '@/lib/types';

/**
 * PRIVATE — Coach & Athlete views ONLY.
 * Never import or render RiskChip anywhere under src/app/scout/**.
 */
interface RiskChipProps {
  zone: RiskZone;
  acwr?: number;
  compact?: boolean;
  className?: string;
}

const RISK_CONFIG: Record<
  RiskZone,
  {
    label: string;
    shortLabel: string;
    classes: string;
    Icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  }
> = {
  green: {
    label: 'Optimal (0.8–1.3 ACWR)',
    shortLabel: 'Optimal',
    classes:
      'bg-[#EEF6EC] text-[#166534] dark:bg-[#0F2E1E] dark:text-[#4ADE80]',
    Icon: CheckCircle2,
  },
  amber: {
    label: 'Caution (Weekly Spike)',
    shortLabel: 'Caution',
    classes:
      'bg-[#FEF3C7] text-[#B45309] dark:bg-[#33270B] dark:text-[#FBBF24]',
    Icon: AlertTriangle,
  },
  red: {
    label: 'High Risk (Overexertion)',
    shortLabel: 'High Risk',
    classes:
      'bg-[#FEE2E2] text-[#B91C1C] dark:bg-[#3A1519] dark:text-[#F87171]',
    Icon: AlertOctagon,
  },
};

export function RiskChip({
  zone,
  acwr,
  compact = false,
  className = '',
}: RiskChipProps) {
  const { label, shortLabel, classes, Icon } = RISK_CONFIG[zone];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-label text-xs font-semibold whitespace-nowrap shrink-0 ${classes} ${className}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
      <span>{compact ? shortLabel : label}</span>
      {typeof acwr === 'number' && (
        <span className="font-mono tabular-nums opacity-90">
          · {acwr.toFixed(2)}
        </span>
      )}
    </span>
  );
}
