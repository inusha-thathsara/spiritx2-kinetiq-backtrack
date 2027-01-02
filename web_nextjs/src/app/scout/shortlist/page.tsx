'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Mail, Trash2 } from 'lucide-react';
import { fetchScoutShortlist, removeLocalScoutShortlist } from '@/lib/api';
import type { ScoutShortlistItem } from '@/lib/types';
import { TrustBadge } from '@/components/TrustBadge';

export default function ScoutShortlistPage() {
  const [items, setItems] = useState<ScoutShortlistItem[]>([]);
  const [requestedIds, setRequestedIds] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchScoutShortlist().then((res) => {
      if (!active) return;
      setItems(res.data);
      if (res.source === 'mock') {
        setNotice(res.notice ?? null);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleRemove = (athleteId: string) => {
    const next = removeLocalScoutShortlist(athleteId);
    setItems(next);
  };

  const handleContactRequest = (athleteId: string) => {
    setRequestedIds((prev) =>
      prev.includes(athleteId) ? prev : [...prev, athleteId]
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-headline text-2xl sm:text-3xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
            Saved Shortlist &amp; Contact Requests
          </h1>
          <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Review shortlisted university track athletes and request an
            introduction via their coach.
          </p>
        </div>
        <Link
          href="/scout/discover"
          className="inline-flex items-center rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container px-4 py-2 font-label text-xs font-semibold hover:border-light-primary self-start sm:self-auto"
        >
          Add More Athletes
        </Link>
      </section>

      {notice && (
        <div className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low px-3.5 py-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {notice}
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-light-outline dark:border-dark-outline p-12 text-center flex flex-col items-center gap-3">
          <p className="text-sm font-semibold">Your shortlist is empty.</p>
          <Link
            href="/scout/discover"
            className="rounded-lg bg-light-primary px-4 py-2 font-label text-xs font-semibold text-white"
          >
            Browse Verified Runners
          </Link>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => {
            const requested = requestedIds.includes(item.athlete_id);
            return (
              <article
                key={item.id}
                className="rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-5 flex flex-col gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/scout/athletes/${item.athlete_id}`}
                      className="font-headline text-base font-bold hover:text-light-primary transition-colors"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-light-on-surface-variant mt-0.5">
                      {item.university} · {item.events.join(' / ')}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${item.name} from shortlist`}
                    onClick={() => handleRemove(item.athlete_id)}
                    className="p-1.5 rounded-lg text-light-on-surface-variant hover:text-light-high-risk-text hover:bg-light-surface cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <TrustBadge value={item.highest_verification_status} />
                  <span className="rounded-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline px-2.5 py-1 text-xs font-mono tabular-nums">
                    {item.best_event}: {item.best_result}
                  </span>
                  <span className="rounded-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline px-2.5 py-1 text-xs font-mono tabular-nums">
                    Form {item.latest_form_score}/100
                  </span>
                </div>

                {item.note && (
                  <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant bg-light-surface dark:bg-dark-surface rounded-lg px-3 py-2 border border-light-outline dark:border-dark-outline">
                    {item.note}
                  </p>
                )}

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-light-outline dark:border-dark-outline mt-auto">
                  <Link
                    href={`/scout/athletes/${item.athlete_id}`}
                    className="font-label text-xs font-semibold text-light-primary dark:text-dark-accent-gold hover:underline"
                  >
                    Open Passport
                  </Link>
                  <button
                    type="button"
                    disabled={requested}
                    onClick={() => handleContactRequest(item.athlete_id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-label text-xs font-semibold transition-colors ${
                      requested
                        ? 'bg-[#EEF6EC] text-[#166534] cursor-default'
                        : 'bg-[#0E7C8B] text-white hover:opacity-90 cursor-pointer'
                    }`}
                  >
                    {requested ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                        <span>Request Sent</span>
                      </>
                    ) : (
                      <>
                        <Mail className="h-3.5 w-3.5" aria-hidden />
                        <span>Request Coach Contact</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
