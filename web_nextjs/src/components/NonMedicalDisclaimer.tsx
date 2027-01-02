import React from 'react';
import { Info } from 'lucide-react';

export function NonMedicalDisclaimer({ className = '' }: { className?: string }) {
  return (
    <div
      role="note"
      className={`flex items-start gap-2 rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low px-3.5 py-2.5 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant ${className}`}
    >
      <Info
        className="h-4 w-4 shrink-0 text-light-accent-gold dark:text-dark-accent-gold mt-0.5"
        aria-hidden
      />
      <p className="leading-relaxed">
        <strong className="font-semibold text-light-on-surface dark:text-dark-on-surface">
          Decision-support risk indicator only:
        </strong>{' '}
        This platform does not provide medical diagnosis, injury prediction, or
        clinical evaluation. Consult a qualified physiotherapist or sports
        physician for pain or suspected injury.
      </p>
    </div>
  );
}
