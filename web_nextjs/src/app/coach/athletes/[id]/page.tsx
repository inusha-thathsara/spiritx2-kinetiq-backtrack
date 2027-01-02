'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Video } from 'lucide-react';
import { fetchCoachReadinessAthlete } from '@/lib/api';
import type { CoachReadinessAthleteDetail } from '@/lib/types';
import { AcwrChart } from '@/components/AcwrChart';
import { RiskChip } from '@/components/RiskChip';
import { OutdatedClipBadge, TrustBadge } from '@/components/TrustBadge';
import { NonMedicalDisclaimer } from '@/components/NonMedicalDisclaimer';

export default function CoachAthleteDetailPage() {
  const params = useParams<{ id: string }>();
  const athleteId = params?.id ?? 'ath-demo-001';

  const [detail, setDetail] = useState<CoachReadinessAthleteDetail | null>(
    null
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setVideoFailed(false);
    fetchCoachReadinessAthlete(athleteId).then((res) => {
      if (!active) return;
      setDetail(res.data);
      if (res.source === 'mock') {
        setNotice(res.notice ?? null);
      }
    });
    return () => {
      active = false;
    };
  }, [athleteId]);

  if (!detail) {
    return (
      <div className="py-16 text-center text-sm text-light-on-surface-variant">
        Loading athlete readiness profile...
      </div>
    );
  }

  const latestCheck = detail.form_checks[0];

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/coach/dashboard"
        className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary self-start"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        <span>Back to Coach Dashboard</span>
      </Link>

      <section className="rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
            {detail.name}
          </h1>
          <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            {detail.university ?? 'University Track Squad'} ·{' '}
            {detail.events.join(' / ')} · Readiness Score{' '}
            <span className="font-mono font-semibold text-light-on-surface dark:text-dark-on-surface">
              {detail.readiness_score}
            </span>
          </p>
        </div>
        <RiskChip zone={detail.risk_zone} acwr={detail.acwr} />
      </section>

      {notice && (
        <div className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low px-3.5 py-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 28-day ACWR Recharts chart + risk reasons */}
        <section className="lg:col-span-6 rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-lg font-bold text-light-on-surface dark:text-dark-on-surface">
                28-Day Load &amp; ACWR Trend
              </h2>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Shaded green band marks Optimal (0.8–1.3) · Dashed line at 1.5
              </p>
            </div>
            <span className="font-mono text-xs font-semibold tabular-nums text-light-primary dark:text-dark-accent-gold">
              ACWR {detail.acwr.toFixed(2)}
            </span>
          </div>

          <AcwrChart data={detail.load_history_28d} />

          {detail.risk_reasons.length > 0 && (
            <div className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-3.5 flex flex-col gap-1.5">
              <h3 className="font-label text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                Decision-Support Risk Reasons
              </h3>
              <ul className="flex flex-col gap-1 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {detail.risk_reasons.map((reason, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span
                      className={`mt-1.5 h-1.5 w-1.5 rounded-full shrink-0 ${
                        detail.risk_zone === 'red'
                          ? 'bg-[#B91C1C]'
                          : 'bg-[#B45309]'
                      }`}
                      aria-hidden
                    />
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Right: Form Check Overlay Video Viewer */}
        <section className="lg:col-span-6 rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-headline text-lg font-bold text-light-on-surface dark:text-dark-on-surface flex items-center gap-2">
              <Video className="h-5 w-5 text-light-primary" aria-hidden />
              <span>Form Check Overlay Viewer</span>
            </h2>
            {latestCheck && (
              <div className="flex flex-wrap items-center gap-2">
                <TrustBadge value={latestCheck.trust_tag} />
                {latestCheck.is_outdated && <OutdatedClipBadge />}
              </div>
            )}
          </div>

          {latestCheck ? (
            <>
              <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-light-outline dark:border-dark-outline bg-[#140507]">
                <div className="absolute top-0 inset-x-0 z-10 bg-[#6B0F1A]/90 text-white px-3 py-1.5 flex items-center justify-between text-xs font-mono">
                  <span>
                    {latestCheck.movement_type === 'sprint_start'
                      ? 'Sprint Start & Drive Phase'
                      : 'Running Gait Mechanics'}
                  </span>
                  <span>
                    Score {latestCheck.form_score}/100 · Conf{' '}
                    {Math.round(latestCheck.confidence * 100)}%
                  </span>
                </div>

                {!videoFailed && latestCheck.overlay_video_url ? (
                  <video
                    src={latestCheck.overlay_video_url}
                    controls
                    playsInline
                    poster="/images/track_gait_frame.jpg"
                    onError={() => setVideoFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="relative w-full h-full">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/track_gait_frame.jpg"
                      alt="Side-view track gait frame fallback"
                      className="w-full h-full object-cover opacity-85"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-black/75 px-3 py-2 text-xs text-white">
                      Overlay video URL unavailable offline — showing sample
                      side-view frame.
                    </div>
                  </div>
                )}
              </div>

              {/* Angles Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {Object.entries(latestCheck.angles_json).map(([key, value]) => (
                  <div
                    key={key}
                    className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-2.5"
                  >
                    <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant capitalize">
                      {key.replaceAll('_', ' ')}
                    </p>
                    <p className="font-mono text-sm font-semibold tabular-nums mt-0.5">
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Gait Flags */}
              {latestCheck.flags_json.length > 0 && (
                <div className="flex flex-col gap-2">
                  <h3 className="font-label text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Detected Gait Flags
                  </h3>
                  {latestCheck.flags_json.map((flag) => (
                    <div
                      key={flag.code}
                      className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">{flag.label}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 font-label text-[10px] font-semibold uppercase ${
                            flag.severity === 'high'
                              ? 'bg-[#FEE2E2] text-[#B91C1C]'
                              : flag.severity === 'moderate'
                              ? 'bg-[#FEF3C7] text-[#B45309]'
                              : 'bg-[#EEF2F5] text-[#4D6670]'
                          }`}
                        >
                          {flag.severity}
                        </span>
                      </div>
                      {flag.detail && (
                        <p className="text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                          {flag.detail}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* AI Coaching Cues */}
              <div className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low p-3.5 flex flex-col gap-1.5">
                <h3 className="font-label text-xs font-semibold text-light-primary dark:text-dark-accent-gold">
                  Coaching Cues
                </h3>
                <ul className="list-disc pl-4 flex flex-col gap-1 text-xs leading-relaxed">
                  {latestCheck.coaching_cues.map((cue, idx) => (
                    <li key={idx}>{cue}</li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <p className="text-sm text-light-on-surface-variant">
              No Form Check clips uploaded for this athlete yet.
            </p>
          )}
        </section>
      </div>

      <NonMedicalDisclaimer />
    </div>
  );
}
