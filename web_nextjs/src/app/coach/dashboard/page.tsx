'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  FileText,
  ImageIcon,
  Video,
} from 'lucide-react';
import {
  fetchCoachReadinessTeam,
  fetchVerificationQueue,
  verifyAchievement,
} from '@/lib/api';
import type {
  CoachReadinessTeamResponse,
  VerificationQueueAchievement,
  VerificationQueueResponse,
} from '@/lib/types';
import { RiskChip } from '@/components/RiskChip';
import { TrustBadge } from '@/components/TrustBadge';
import { NonMedicalDisclaimer } from '@/components/NonMedicalDisclaimer';
import { ProofPreviewModal } from '@/components/ProofPreviewModal';

export default function CoachDashboardPage() {
  const [team, setTeam] = useState<CoachReadinessTeamResponse | null>(null);
  const [queue, setQueue] = useState<VerificationQueueResponse>({
    achievements: [],
    clips: [],
  });
  const [notice, setNotice] = useState<string | null>(null);
  const [previewItem, setPreviewItem] =
    useState<VerificationQueueAchievement | null>(null);
  const [decidingId, setDecidingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([fetchCoachReadinessTeam(), fetchVerificationQueue()]).then(
      ([teamRes, queueRes]) => {
        if (!active) return;
        setTeam(teamRes.data);
        setQueue(queueRes.data);
        if (teamRes.source === 'mock' || queueRes.source === 'mock') {
          setNotice(teamRes.notice ?? queueRes.notice ?? null);
        }
      }
    );
    return () => {
      active = false;
    };
  }, []);

  const handleDecision = async (achievementId: string, approve: boolean) => {
    setDecidingId(achievementId);
    await verifyAchievement(achievementId, { approve });
    setQueue((prev) => ({
      ...prev,
      achievements: prev.achievements.map((item) =>
        item.id === achievementId
          ? {
              ...item,
              status: approve ? 'coach_verified' : 'self_reported',
            }
          : item
      ),
    }));
    setDecidingId(null);
  };

  const athletes = team?.athletes ?? [];
  const redCount = athletes.filter((a) => a.risk_zone === 'red').length;
  const amberCount = athletes.filter((a) => a.risk_zone === 'amber').length;
  const avgReadiness =
    athletes.length > 0
      ? Math.round(
          athletes.reduce((sum, a) => sum + a.readiness_score, 0) /
            athletes.length
        )
      : 0;
  const pendingCount = queue.achievements.filter(
    (a) => a.status === 'self_reported'
  ).length;

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-headline text-2xl sm:text-3xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
            Coach Readiness Dashboard
          </h1>
          <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Monitor rolling ACWR workload indicators, active gait flags, and
            athlete proof verification requests.
          </p>
        </div>
        <Link
          href="/coach/sessions"
          className="inline-flex items-center gap-1.5 rounded-lg bg-light-primary dark:bg-dark-primary px-4 py-2 font-label text-xs font-semibold text-white hover:opacity-90 whitespace-nowrap self-start sm:self-auto"
        >
          <span>Log Squad Session</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </section>

      {notice && (
        <div className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low px-3.5 py-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {notice}
        </div>
      )}

      {/* KPI Strip */}
      <section
        aria-label="Squad Readiness KPIs"
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <article className="rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-5 flex items-center justify-between gap-4">
          <div>
            <p className="font-label text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Mean Readiness Score
            </p>
            <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Across {athletes.length} tracked athletes
            </p>
          </div>
          <p className="font-headline text-4xl font-bold tabular-nums text-light-optimal-text dark:text-dark-optimal-text">
            {avgReadiness}
          </p>
        </article>

        <article className="rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-5 flex items-center justify-between gap-4">
          <div>
            <p className="font-label text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              High Risk / Caution Alerts
            </p>
            <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Active workload spikes &amp; gait flags
            </p>
          </div>
          <p className="font-headline text-4xl font-bold tabular-nums text-light-high-risk-text dark:text-dark-high-risk-text whitespace-nowrap">
            {redCount} / {amberCount}
          </p>
        </article>

        <article className="rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-5 flex items-center justify-between gap-4">
          <div>
            <p className="font-label text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Pending Verifications
            </p>
            <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Self-reported PBs awaiting proof check
            </p>
          </div>
          <p className="font-headline text-4xl font-bold tabular-nums text-light-caution-text dark:text-dark-caution-text">
            {pendingCount}
          </p>
        </article>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Team Readiness List with risk_reasons[] */}
        <section className="lg:col-span-7 rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-headline text-lg font-bold text-light-on-surface dark:text-dark-on-surface">
              Squad Risk &amp; Load Monitor
            </h2>
            <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Click athlete for 28-day ACWR
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {athletes.map((athlete) => (
              <Link
                key={athlete.athlete_id}
                href={`/coach/athletes/${athlete.athlete_id}`}
                className="rounded-lg border border-light-outline dark:border-dark-outline p-4 hover:border-light-primary dark:hover:border-dark-primary transition-colors flex flex-col gap-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-title text-sm font-bold text-light-on-surface dark:text-dark-on-surface">
                      {athlete.name}
                    </h3>
                    <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5 tabular-nums">
                      {athlete.events.join(' / ')} · Acute 7d:{' '}
                      {Math.round(athlete.acute_load_7d)} · Chronic 28d avg:{' '}
                      {Math.round(athlete.chronic_weekly_avg_28d)} · Readiness:{' '}
                      {athlete.readiness_score}
                    </p>
                  </div>
                  <RiskChip zone={athlete.risk_zone} acwr={athlete.acwr} />
                </div>

                {/* Exact risk_reasons[] shown beside every amber/red runner */}
                {athlete.risk_reasons.length > 0 && (
                  <ul className="flex flex-col gap-1 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline px-3 py-2 text-xs text-light-on-surface dark:text-dark-on-surface">
                    {athlete.risk_reasons.map((reason, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span
                          className={`mt-1.5 h-1.5 w-1.5 rounded-full shrink-0 ${
                            athlete.risk_zone === 'red'
                              ? 'bg-[#B91C1C]'
                              : 'bg-[#B45309]'
                          }`}
                          aria-hidden
                        />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Link>
            ))}
          </div>
        </section>

        {/* Verification Queue with proof photo/PDF preview */}
        <section className="lg:col-span-5 rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-lg font-bold text-light-on-surface dark:text-dark-on-surface">
              Verification Queue
            </h2>
            <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {pendingCount} pending
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {queue.achievements.length === 0 ? (
              <div className="py-8 text-center rounded-lg border border-dashed border-light-outline dark:border-dark-outline">
                <CheckCircle2
                  className="h-6 w-6 mx-auto text-light-optimal-text mb-2"
                  aria-hidden
                />
                <p className="text-sm font-semibold">All achievements reviewed</p>
              </div>
            ) : (
              queue.achievements.map((item) => {
                const isPdf =
                  item.proof_mime_type?.includes('pdf') ||
                  item.proof_url.toLowerCase().endsWith('.pdf');
                const isApproved = item.status === 'coach_verified';

                return (
                  <article
                    key={item.id}
                    className="rounded-lg border border-light-outline dark:border-dark-outline p-3.5 flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-title text-sm font-bold text-light-on-surface dark:text-dark-on-surface truncate">
                          {item.athlete_name} — {item.event}
                        </h3>
                        <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5 flex items-center gap-1.5">
                          {isPdf ? (
                            <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden />
                          ) : (
                            <ImageIcon className="h-3.5 w-3.5 shrink-0" aria-hidden />
                          )}
                          <span className="truncate">{item.meet_name}</span>
                        </p>
                      </div>
                      <span className="font-mono text-sm font-semibold tabular-nums text-light-on-surface dark:text-dark-on-surface shrink-0">
                        {item.result_value}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <TrustBadge value={item.status} />
                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-light-outline dark:border-dark-outline px-2.5 py-1 font-label text-xs font-semibold text-light-on-surface dark:text-dark-on-surface hover:border-light-primary cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden />
                        <span>{isPdf ? 'Preview PDF' : 'Preview Photo'}</span>
                      </button>
                    </div>

                    {!isApproved && (
                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-light-outline dark:border-dark-outline">
                        <button
                          type="button"
                          disabled={decidingId === item.id}
                          onClick={() => handleDecision(item.id, false)}
                          className="rounded-lg border border-light-outline dark:border-dark-outline px-3 py-1.5 font-label text-xs font-semibold hover:bg-light-surface dark:hover:bg-dark-surface cursor-pointer disabled:opacity-50"
                        >
                          Reject
                        </button>
                        <button
                          type="button"
                          disabled={decidingId === item.id}
                          onClick={() => handleDecision(item.id, true)}
                          className="rounded-lg bg-[#0E7C8B] text-white px-3 py-1.5 font-label text-xs font-semibold hover:opacity-90 cursor-pointer disabled:opacity-50"
                        >
                          Approve (Coach-Verified)
                        </button>
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>

          {queue.clips.length > 0 && (
            <div className="pt-3 border-t border-light-outline dark:border-dark-outline flex flex-col gap-2">
              <h3 className="font-label text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Self-Submitted Form Check Clips
              </h3>
              {queue.clips.map((clip) => (
                <Link
                  key={clip.id}
                  href={`/coach/athletes/${clip.athlete_id}`}
                  className="flex items-center justify-between gap-2 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline px-3 py-2 hover:border-light-primary transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Video
                      className="h-4 w-4 text-light-primary shrink-0"
                      aria-hidden
                    />
                    <span className="text-xs font-semibold truncate">
                      {clip.athlete_name} ·{' '}
                      {clip.movement_type === 'sprint_start'
                        ? 'Sprint Start'
                        : 'Running Gait'}
                    </span>
                  </div>
                  <TrustBadge value={clip.trust_tag} />
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      <NonMedicalDisclaimer />

      {previewItem && (
        <ProofPreviewModal
          title={`${previewItem.athlete_name} — ${previewItem.event} (${previewItem.result_value})`}
          subtitle={previewItem.meet_name}
          proofUrl={previewItem.proof_url}
          mimeType={previewItem.proof_mime_type}
          onClose={() => setPreviewItem(null)}
        />
      )}
    </div>
  );
}
