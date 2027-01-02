'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Printer,
  ShieldCheck,
  Video,
} from 'lucide-react';
import {
  addScoutShortlist,
  fetchScoutAthletePassport,
  fetchScoutShortlist,
} from '@/lib/api';
import type { ScoutPassportPublic } from '@/lib/types';
import { TrustBadge } from '@/components/TrustBadge';

export default function ScoutAthletePassportPage() {
  const params = useParams<{ id: string }>();
  const athleteId = params?.id ?? 'ath-demo-001';

  const [passport, setPassport] = useState<ScoutPassportPublic | null>(null);
  const [saved, setSaved] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchScoutAthletePassport(athleteId),
      fetchScoutShortlist(),
    ]).then(([passportRes, shortlistRes]) => {
      if (!active) return;
      setPassport(passportRes.data);
      setSaved(
        shortlistRes.data.some((item) => item.athlete_id === athleteId)
      );
      if (passportRes.source === 'mock') {
        setNotice(passportRes.notice ?? null);
      }
    });
    return () => {
      active = false;
    };
  }, [athleteId]);

  const handleSave = async () => {
    if (!passport || saved) return;
    await addScoutShortlist({ athlete_id: passport.athlete_id });
    setSaved(true);
  };

  if (!passport) {
    return (
      <div className="py-16 text-center text-sm text-light-on-surface-variant">
        Loading public Track Athlete Passport...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/scout/discover"
          className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          <span>Back to Discover</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={saved}
            onClick={handleSave}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-label text-xs font-semibold ${
              saved
                ? 'border-[#0E7C8B]/40 bg-[#E6F3F5] text-[#0E7C8B] cursor-default'
                : 'border-light-outline dark:border-dark-outline hover:border-[#0E7C8B] cursor-pointer'
            }`}
          >
            {saved ? (
              <>
                <BookmarkCheck className="h-3.5 w-3.5" aria-hidden />
                <span>Shortlisted</span>
              </>
            ) : (
              <>
                <Bookmark className="h-3.5 w-3.5" aria-hidden />
                <span>Save to Shortlist</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-light-primary dark:bg-dark-primary px-3.5 py-1.5 font-label text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="no-print rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low px-3.5 py-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {notice}
        </div>
      )}

      {/* Printable Public Track Athlete Passport */}
      <article className="rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-6 sm:p-8 print:border-0 print:shadow-none print:p-0 flex flex-col gap-6">
        <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-light-outline dark:border-dark-outline">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E7C8B] mb-2">
              <ShieldCheck className="h-4 w-4" aria-hidden />
              <span>KinetiQ Public Verified Track Athlete Passport</span>
            </div>
            <h1 className="font-headline text-3xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface print:text-black">
              {passport.name}
            </h1>
            <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 print:text-neutral-700">
              {passport.university} · Events: {passport.events.join(' / ')}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-4 py-2.5 text-center print:bg-white">
              <p className="text-[11px] text-light-on-surface-variant">
                Latest Form
              </p>
              <p className="font-mono text-xl font-bold tabular-nums">
                {passport.latest_form_score}
              </p>
            </div>
            <div className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-4 py-2.5 text-center print:bg-white">
              <p className="text-[11px] text-light-on-surface-variant">
                Sessions (30d)
              </p>
              <p className="font-mono text-xl font-bold tabular-nums">
                {passport.confirmed_sessions_last_30d}
              </p>
            </div>
          </div>
        </header>

        {/* AI Public Scouting Summary */}
        <section className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low p-4 print:bg-neutral-50">
          <h2 className="font-label text-xs font-semibold text-light-primary dark:text-dark-accent-gold mb-1.5 print:text-black">
            Verified Scouting Summary
          </h2>
          <p className="font-body text-sm leading-relaxed text-light-on-surface dark:text-dark-on-surface print:text-neutral-800">
            {passport.ai_summary}
          </p>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 print:grid-cols-12">
          {/* Verified Achievements */}
          <section className="lg:col-span-7 print:col-span-7 flex flex-col gap-3">
            <h2 className="font-headline text-lg font-bold">
              Verified Achievements &amp; Personal Bests
            </h2>
            <div className="divide-y divide-light-outline dark:divide-dark-outline rounded-lg border border-light-outline dark:border-dark-outline">
              {passport.verified_achievements.map((ach) => (
                <div
                  key={ach.id}
                  className="p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-title text-sm font-bold">
                      {ach.event} ·{' '}
                      <span className="font-mono tabular-nums">
                        {ach.result_value}
                      </span>
                    </p>
                    <p className="text-xs text-light-on-surface-variant mt-0.5">
                      {ach.meet_name}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <TrustBadge value={ach.status} />
                    <a
                      href={ach.proof_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="no-print inline-flex items-center gap-1 rounded-md border border-light-outline px-2 py-1 text-[11px] font-semibold hover:border-light-primary"
                    >
                      <span>Proof</span>
                      <ExternalLink className="h-3 w-3" aria-hidden />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Form Score Progression */}
          <section className="lg:col-span-5 print:col-span-5 flex flex-col gap-3">
            <h2 className="font-headline text-lg font-bold">
              Form Score Progression
            </h2>
            <div className="rounded-lg border border-light-outline dark:border-dark-outline divide-y divide-light-outline dark:divide-dark-outline">
              {passport.form_trend.map((pt, idx) => (
                <div
                  key={`${pt.date}-${idx}`}
                  className="p-3.5 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-mono text-xs font-semibold">{pt.date}</p>
                    <p className="text-[11px] text-light-on-surface-variant capitalize">
                      {pt.movement_type.replaceAll('_', ' ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <TrustBadge value={pt.trust_tag} />
                    <span className="font-mono text-sm font-bold tabular-nums w-8 text-right">
                      {pt.form_score}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Public Clips */}
        <section className="no-print flex flex-col gap-3 pt-2">
          <h2 className="font-headline text-lg font-bold flex items-center gap-2">
            <Video className="h-5 w-5 text-[#0E7C8B]" aria-hidden />
            <span>Public Overlay Clips</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {passport.public_clips.map((clip) => (
              <div
                key={clip.id}
                className="rounded-lg border border-light-outline dark:border-dark-outline p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-title text-sm font-semibold capitalize truncate">
                    {clip.movement_type.replaceAll('_', ' ')}
                  </p>
                  <p className="font-mono text-[11px] text-light-on-surface-variant">
                    {clip.created_at.slice(0, 10)}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <TrustBadge value={clip.trust_tag} />
                  <a
                    href={clip.overlay_video_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-md border border-light-outline px-2.5 py-1 text-xs font-semibold hover:border-[#0E7C8B]"
                  >
                    <span>Open</span>
                    <ExternalLink className="h-3 w-3" aria-hidden />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
}
