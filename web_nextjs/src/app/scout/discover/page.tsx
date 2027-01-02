'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Bookmark, BookmarkCheck, ShieldCheck } from 'lucide-react';
import {
  addScoutShortlist,
  fetchScoutAthletes,
  fetchScoutShortlist,
} from '@/lib/api';
import type { ScoutAthleteSummary } from '@/lib/types';
import { TrustBadge } from '@/components/TrustBadge';

const EVENT_OPTIONS = ['all', '100m', '200m', '400m', '800m', '1500m'];

export default function ScoutDiscoverPage() {
  const [athletes, setAthletes] = useState<ScoutAthleteSummary[]>([]);
  const [shortlistedIds, setShortlistedIds] = useState<string[]>([]);
  const [eventFilter, setEventFilter] = useState('all');
  const [universityFilter, setUniversityFilter] = useState('all');
  const [verifiedOnly, setVerifiedOnly] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchScoutAthletes({
      event: eventFilter,
      university: universityFilter,
      verified_only: verifiedOnly,
    }).then((res) => {
      if (!active) return;
      setAthletes(res.data);
      if (res.source === 'mock') {
        setNotice(res.notice ?? null);
      }
    });
    return () => {
      active = false;
    };
  }, [eventFilter, universityFilter, verifiedOnly]);

  useEffect(() => {
    let active = true;
    fetchScoutShortlist().then((res) => {
      if (!active) return;
      setShortlistedIds(res.data.map((i) => i.athlete_id));
    });
    return () => {
      active = false;
    };
  }, []);

  const universities = useMemo(() => {
    const uniq = new Set(athletes.map((a) => a.university));
    return ['all', ...Array.from(uniq)];
  }, [athletes]);

  const handleSave = async (athleteId: string) => {
    await addScoutShortlist({ athlete_id: athleteId });
    setShortlistedIds((prev) =>
      prev.includes(athleteId) ? prev : [...prev, athleteId]
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-headline text-2xl sm:text-3xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
            Discover Verified Runners
          </h1>
          <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Public, verified university Track Athlete Passports filtered by
            event, university, and official status.
          </p>
        </div>
        <Link
          href="/scout/shortlist"
          className="inline-flex items-center gap-1.5 rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container px-4 py-2 font-label text-xs font-semibold hover:border-light-primary self-start sm:self-auto"
        >
          <BookmarkCheck className="h-4 w-4 text-[#0E7C8B]" aria-hidden />
          <span>Shortlist ({shortlistedIds.length})</span>
        </Link>
      </section>

      <div className="rounded-lg border border-[#0E7C8B]/30 bg-[#E6F3F5]/70 dark:bg-[#0D2E33]/60 px-4 py-2.5 flex items-center gap-2 text-xs text-[#0E7C8B] dark:text-[#5FD1DF]">
        <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden />
        <span>
          Public verified view — showing identity, university, verified PBs,
          confirmed attendance, and public Form Check trends only.
        </span>
      </div>

      {notice && (
        <div className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low px-3.5 py-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {notice}
        </div>
      )}

      {/* Filter Bar */}
      <section className="rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-4 flex flex-wrap items-center gap-4">
        <label className="flex flex-col gap-1 min-w-[140px]">
          <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
            Event
          </span>
          <select
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
            className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-1.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0E7C8B]"
          >
            {EVENT_OPTIONS.map((ev) => (
              <option key={ev} value={ev}>
                {ev === 'all' ? 'All Events' : ev}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 min-w-[200px]">
          <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
            University
          </span>
          <select
            value={universityFilter}
            onChange={(e) => setUniversityFilter(e.target.value)}
            className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-1.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0E7C8B]"
          >
            {universities.map((uni) => (
              <option key={uni} value={uni}>
                {uni === 'all' ? 'All Universities' : uni}
              </option>
            ))}
          </select>
        </label>

        <label className="inline-flex items-center gap-2 pt-4 cursor-pointer">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
            className="h-4 w-4 accent-[#0E7C8B]"
          />
          <span className="font-label text-xs font-semibold">
            Verified PBs only
          </span>
        </label>
      </section>

      {/* Runner Cards */}
      {athletes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-light-outline dark:border-dark-outline p-12 text-center text-sm text-light-on-surface-variant">
          No verified runners match the selected filters.
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {athletes.map((athlete) => {
            const isSaved = shortlistedIds.includes(athlete.athlete_id);
            return (
              <article
                key={athlete.athlete_id}
                className="rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-5 flex flex-col gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-headline text-base font-bold truncate">
                      {athlete.name}
                    </h2>
                    <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate mt-0.5">
                      {athlete.university}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-sm font-bold tabular-nums">
                      {athlete.best_result}
                    </p>
                    <p className="text-[11px] text-light-on-surface-variant">
                      {athlete.best_event} PB
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <TrustBadge value={athlete.highest_verification_status} />
                  <span className="rounded-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline px-2.5 py-1 text-xs font-mono tabular-nums">
                    Form {athlete.latest_form_score}/100
                  </span>
                </div>

                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Events: {athlete.events.join(', ')} ·{' '}
                  {athlete.confirmed_sessions_last_30d} confirmed sessions (30d)
                </p>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-light-outline dark:border-dark-outline mt-auto">
                  <button
                    type="button"
                    disabled={isSaved}
                    onClick={() => handleSave(athlete.athlete_id)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 font-label text-xs font-semibold transition-colors ${
                      isSaved
                        ? 'border-[#0E7C8B]/40 bg-[#E6F3F5] text-[#0E7C8B] cursor-default'
                        : 'border-light-outline dark:border-dark-outline hover:border-[#0E7C8B] cursor-pointer'
                    }`}
                  >
                    {isSaved ? (
                      <>
                        <BookmarkCheck className="h-3.5 w-3.5" aria-hidden />
                        <span>Saved</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="h-3.5 w-3.5" aria-hidden />
                        <span>Shortlist</span>
                      </>
                    )}
                  </button>
                  <Link
                    href={`/scout/athletes/${athlete.athlete_id}`}
                    className="rounded-lg bg-light-primary dark:bg-dark-primary px-3 py-1.5 font-label text-xs font-semibold text-white hover:opacity-90"
                  >
                    View Passport
                  </Link>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
