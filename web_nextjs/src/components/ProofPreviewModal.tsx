'use client';

import React from 'react';
import { ExternalLink, FileText, X } from 'lucide-react';

interface ProofPreviewModalProps {
  title: string;
  subtitle: string;
  proofUrl: string;
  mimeType?: string;
  onClose: () => void;
}

export function ProofPreviewModal({
  title,
  subtitle,
  proofUrl,
  mimeType,
  onClose,
}: ProofPreviewModalProps) {
  const isPdf =
    mimeType?.includes('pdf') || proofUrl.toLowerCase().endsWith('.pdf');
  const isImage =
    mimeType?.startsWith('image/') ||
    /\.(jpg|jpeg|png|webp|gif)$/i.test(proofUrl);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Proof preview: ${title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-light-outline dark:border-dark-outline">
          <div className="min-w-0">
            <h3 className="font-headline text-base font-bold text-light-on-surface dark:text-dark-on-surface truncate">
              {title}
            </h3>
            <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {subtitle}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={proofUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-light-outline dark:border-dark-outline px-2.5 py-1.5 font-label text-xs font-semibold text-light-on-surface dark:text-dark-on-surface hover:border-light-primary"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              <span>Open</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close proof preview"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-light-surface dark:hover:bg-dark-surface text-light-on-surface-variant cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>

        <div className="p-4 bg-light-surface dark:bg-dark-surface flex items-center justify-center min-h-[280px] max-h-[70vh] overflow-auto">
          {isPdf ? (
            <iframe
              src={proofUrl}
              title={`PDF proof for ${title}`}
              className="w-full h-[60vh] rounded-lg border border-light-outline dark:border-dark-outline bg-white"
            />
          ) : isImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={proofUrl}
              alt={`Proof document for ${title}`}
              className="max-h-[60vh] w-auto rounded-lg object-contain border border-light-outline dark:border-dark-outline"
            />
          ) : (
            <div className="text-center p-8 flex flex-col items-center gap-2">
              <FileText
                className="h-10 w-10 text-light-on-surface-variant"
                aria-hidden
              />
              <p className="text-sm font-medium text-light-on-surface dark:text-dark-on-surface">
                Preview unavailable for this file type.
              </p>
              <a
                href={proofUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-light-primary dark:text-dark-accent-gold underline"
              >
                Open proof link in new tab
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
