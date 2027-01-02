'use client';

import React, { useMemo, useState } from 'react';
import { Check, CheckCircle2, FileText, X } from 'lucide-react';
import { useKinetiq } from '@/components/kinetiq-provider';
import { AthleteAvatar } from '@/components/athlete-avatar';
import { AcwrChart } from '@/components/acwr-chart';
import { GaitOverlay } from '@/components/gait-overlay';
import {
  ATTENDANCE_ROSTER_IDS,
  CoachTabId,
  IntensityLevel,
  RiskLevel,
} from '@/lib/kinetiq-data';

const COACH_TABS: { id: CoachTabId; label: string }[] = [
  { id: 'readiness', label: 'Readiness' },
  { id: 'sessions', label: 'Sessions' },
  { id: 'drilldown', label: 'Drill-Down' },
];

const INTENSITY_OPTIONS: IntensityLevel[] = [
  'Moderate',
  'High 90%',
  'Max 95%+',
];

function getRiskBadgeClasses(risk: RiskLevel): string {
  if (risk === 'High Risk') {
    return 'bg-light-high-risk-bg dark:bg-dark-high-risk-bg text-light-high-risk-text dark:text-dark-high-risk-text';
  }
  if (risk === 'Caution') {
    return 'bg-light-caution-bg dark:bg-dark-caution-bg text-light-caution-text dark:text-dark-caution-text';
  }
  return 'bg-light-optimal-bg dark:bg-dark-optimal-bg text-light-optimal-text dark:text-dark-optimal-text';
}

function getRiskTextClasses(risk: RiskLevel): string {
  if (risk === 'High Risk') {
    return 'text-light-high-risk-text dark:text-dark-high-risk-text';
  }
  if (risk === 'Caution') {
    return 'text-light-caution-text dark:text-dark-caution-text';
  }
  return 'text-light-optimal-text dark:text-dark-optimal-text';
}

export function CoachPortal() {
  const {
    coachTab,
    setCoachTab,
    athletes,
    selectedDrilldownId,
    openDrilldown,
    verifications,
    pendingVerificationCount,
    handleVerificationDecision,
    sessions,
    logSession,
  } = useKinetiq();

  const [eventGroup, setEventGroup] = useState('Sprints (100m – 400m)');
  const [prescription, setPrescription] = useState('6 × 150m (3 min rest)');
  const [intensity, setIntensity] = useState<IntensityLevel>('High 90%');
  const [presentIds, setPresentIds] = useState<string[]>([
    'kavinda-perera',
    'nethmi-silva',
    'dinithi-jayawardena',
    'ashan-ranasinghe',
  ]);
  const [sessionSavedMsg, setSessionSavedMsg] = useState<string | null>(null);
  const [showOverlayLandmarks, setShowOverlayLandmarks] = useState(true);

  const squadAthletes = useMemo(
    () => athletes.filter((a) => a.squadMember),
    [athletes]
  );

  // Featured top 3 athletes for the Readiness monitor (Nethmi, Kavinda, Dinithi) plus any elevated risk squad athletes
  const monitoredAthletes = useMemo(() => {
    const order = ['nethmi-silva', 'kavinda-perera', 'dinithi-jayawardena'];
    return [...squadAthletes]
      .filter((a) => order.includes(a.id) || a.riskLevel !== 'Optimal')
      .sort((a, b) => b.acwr - a.acwr);
  }, [squadAthletes]);

  const highRiskCount = squadAthletes.filter(
    (a) => a.riskLevel === 'High Risk'
  ).length;
  const cautionCount = squadAthletes.filter(
    (a) => a.riskLevel === 'Caution'
  ).length;

  // Baseline matches Stitch design (22 squad athletes, 19 cleared -> 84%) and adapts dynamically when risk flags shift
  const baseRed = 1;
  const baseAmber = 1;
  const displayRed = Math.max(0, 2 + (highRiskCount - baseRed));
  const displayAmber = Math.max(0, 3 + (cautionCount - baseAmber));
  const clearedCount = Math.max(12, Math.min(22, 22 - (displayRed + Math.max(0, displayAmber - 2))));
  const readinessPct = Math.round(
    Math.max(60, Math.min(98, 84 - (highRiskCount - baseRed) * 4 - (cautionCount - baseAmber) * 2))
  );

  const visibleVerifications = verifications.filter(
    (v) => v.status !== 'rejected'
  );

  const drilldownAthlete =
    athletes.find((a) => a.id === selectedDrilldownId) || squadAthletes[0];

  const attendanceRoster = ATTENDANCE_ROSTER_IDS.map((id) =>
    athletes.find((a) => a.id === id)
  ).filter(Boolean);

  const toggleAttendee = (id: string) => {
    setSessionSavedMsg(null);
    setPresentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSaveSession = () => {
    if (presentIds.length === 0) {
      setSessionSavedMsg('Select at least one attending athlete to log load.');
      return;
    }
    logSession({
      eventGroup,
      prescription,
      intensity,
      attendeeIds: presentIds,
    });
    setSessionSavedMsg(
      `Session logged — ACWR recalculated for ${presentIds.length} attending athlete${
        presentIds.length === 1 ? '' : 's'
      }.`
    );
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header + Sub-Tabs */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
            Coach Readiness Dashboard
          </h1>
          <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            University of Moratuwa · Track &amp; Field Squad (22 Athletes)
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Coach portal sections"
          className="flex items-center gap-1 p-1 rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline w-full md:w-96 shrink-0"
        >
          {COACH_TABS.map((tab) => {
            const active = coachTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCoachTab(tab.id)}
                className={`flex-1 py-2 px-3 rounded-lg font-label text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                  active
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* TAB 1: READINESS DASHBOARD */}
      {coachTab === 'readiness' && (
        <div role="tabpanel" className="flex flex-col gap-6">
          {/* KPI Strip */}
          <section
            aria-label="Squad KPIs"
            className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch"
          >
            <article className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-xl p-5 flex items-center justify-between gap-4">
              <div className="flex flex-col gap-1 min-w-0">
                <span className="font-label text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Squad Readiness
                </span>
                <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {clearedCount} of 22 cleared for full sprint load
                </span>
              </div>
              <p className="font-headline text-4xl font-bold tracking-tight tabular-nums text-light-optimal-text dark:text-dark-optimal-text shrink-0">
                {readinessPct}%
              </p>
            </article>

            <article className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-xl p-5 flex items-center justify-between gap-4">
              <div className="flex flex-col gap-1 min-w-0">
                <span className="font-label text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Active Red / Amber Alerts
                </span>
                <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Volume spikes + gait flags
                </span>
              </div>
              <p className="font-headline text-4xl font-bold tracking-tight tabular-nums text-light-high-risk-text dark:text-dark-high-risk-text shrink-0 whitespace-nowrap">
                {displayRed} / {displayAmber}
              </p>
            </article>

            <article className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-xl p-5 flex items-center justify-between gap-4">
              <div className="flex flex-col gap-1 min-w-0">
                <span className="font-label text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Pending Verifications
                </span>
                <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Athlete PBs awaiting scorecard check
                </span>
              </div>
              <p className="font-headline text-4xl font-bold tracking-tight tabular-nums text-light-caution-text dark:text-dark-caution-text shrink-0">
                {pendingVerificationCount}
              </p>
            </article>
          </section>

          {/* 12-Col Split: Athlete Risk Table + Verification Queue */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 7 Cols: Athlete Risk & Load Monitor */}
            <section className="lg:col-span-7 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-xl p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Athlete Risk &amp; Load Monitor
                </h2>
                <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                  Click any row to drill down
                </span>
              </div>

              <div className="flex flex-col gap-3">
                {monitoredAthletes.map((athlete) => (
                  <button
                    key={athlete.id}
                    type="button"
                    onClick={() => openDrilldown(athlete.id)}
                    className="w-full text-left p-3.5 rounded-lg border border-light-outline dark:border-dark-outline hover:border-light-primary dark:hover:border-dark-primary flex items-center justify-between gap-4 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-light-primary"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <AthleteAvatar
                        src={athlete.avatar}
                        alt={athlete.name}
                        initials={athlete.initials}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <h3 className="font-title text-sm font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                          {athlete.name} · {athlete.eventGroup}
                        </h3>
                        <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate mt-0.5">
                          {athlete.riskSummary}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`font-mono text-sm font-semibold tabular-nums ${getRiskTextClasses(
                          athlete.riskLevel
                        )}`}
                      >
                        {athlete.acwr.toFixed(2)}
                      </span>
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full font-label text-xs font-semibold whitespace-nowrap ${getRiskBadgeClasses(
                          athlete.riskLevel
                        )}`}
                      >
                        {athlete.riskLevel}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant pt-1">
                Decision-support only — not medical diagnosis. Consult a qualified
                physiotherapist for pain or injury.
              </p>
            </section>

            {/* Right 5 Cols: Verification Queue */}
            <section className="lg:col-span-5 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-xl p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Verification Queue
                </h2>
                <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                  1-click PB approval
                </span>
              </div>

              {visibleVerifications.length === 0 ? (
                <div className="py-10 px-4 text-center rounded-lg border border-dashed border-light-outline dark:border-dark-outline">
                  <CheckCircle2
                    className="w-6 h-6 mx-auto text-light-optimal-text dark:text-dark-optimal-text mb-2"
                    aria-hidden="true"
                  />
                  <p className="font-title text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                    All pending PBs reviewed
                  </p>
                  <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                    New athlete submissions from Athlete View appear here.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {visibleVerifications.map((item) => {
                    const isApproved = item.status === 'approved';
                    return (
                      <article
                        key={item.id}
                        className="p-3.5 rounded-lg border border-light-outline dark:border-dark-outline flex flex-col gap-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="font-title text-sm font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                              {item.athleteName} — {item.event}
                            </h3>
                            <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5 flex items-center gap-1.5">
                              <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span className="truncate">
                                {item.meet} · {item.proofType}
                              </span>
                            </p>
                          </div>
                          <span className="font-mono text-sm font-semibold tabular-nums text-light-on-surface dark:text-dark-on-surface shrink-0">
                            {item.time}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-3 pt-1">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full font-label text-xs font-semibold whitespace-nowrap ${
                              isApproved
                                ? 'bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-accent-gold dark:border-dark-accent-gold text-light-on-surface dark:text-dark-on-surface'
                                : 'bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant'
                            }`}
                          >
                            {isApproved ? 'Coach-Verified' : 'Self-Reported'}
                          </span>

                          {!isApproved ? (
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  handleVerificationDecision(item.id, false)
                                }
                                className="px-3 py-1.5 rounded-lg border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface dark:hover:bg-dark-surface font-label text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors duration-150"
                              >
                                Reject
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleVerificationDecision(item.id, true)
                                }
                                className="px-3 py-1.5 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 font-label text-xs font-semibold whitespace-nowrap cursor-pointer transition-opacity duration-150"
                              >
                                Approve
                              </button>
                            </div>
                          ) : (
                            <span className="font-body text-xs font-medium text-light-optimal-text dark:text-dark-optimal-text whitespace-nowrap">
                              Synced to Passport
                            </span>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* TAB 2: SQUAD SESSIONS */}
      {coachTab === 'sessions' && (
        <div role="tabpanel" className="flex flex-col gap-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section className="lg:col-span-6 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-xl p-5 flex flex-col gap-4">
              <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
                Fast Workout Logger
              </h2>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Event Group
                </span>
                <select
                  value={eventGroup}
                  onChange={(e) => setEventGroup(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-body text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
                >
                  <option>Sprints (100m – 400m)</option>
                  <option>Hurdles (100mH / 400mH)</option>
                  <option>Middle Distance (800m – 1500m)</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Distance / Intervals
                </span>
                <input
                  type="text"
                  value={prescription}
                  onChange={(e) => setPrescription(e.target.value)}
                  placeholder="6 × 150m (3 min rest)"
                  className="w-full px-3 py-2 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-body text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </label>

              <div className="flex flex-col gap-1.5">
                <span className="font-label text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Prescribed Intensity
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {INTENSITY_OPTIONS.map((option) => {
                    const active = intensity === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setIntensity(option)}
                        className={`py-2 px-2.5 rounded-lg border font-label text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors duration-150 ${
                          active
                            ? 'border-light-primary dark:border-dark-primary bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                            : 'border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-light-primary/50'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            <section className="lg:col-span-6 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-xl p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
                  1-Click Attendance
                </h2>
                <span className="font-mono text-sm font-semibold tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {presentIds.length} / {attendanceRoster.length} Present
                </span>
              </div>

              <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Zero daily athlete check-ins — coach confirmation updates rolling
                ACWR automatically.
              </p>

              <div className="flex flex-wrap gap-2">
                {attendanceRoster.map((athlete) => {
                  if (!athlete) return null;
                  const isPresent = presentIds.includes(athlete.id);
                  return (
                    <button
                      key={athlete.id}
                      type="button"
                      onClick={() => toggleAttendee(athlete.id)}
                      aria-pressed={isPresent}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-label text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors duration-150 ${
                        isPresent
                          ? 'bg-light-optimal-bg dark:bg-dark-optimal-bg text-light-optimal-text dark:text-dark-optimal-text'
                          : 'bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {isPresent ? (
                        <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <X className="w-3.5 h-3.5 opacity-50 shrink-0" aria-hidden="true" />
                      )}
                      <span>{athlete.shortName}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleSaveSession}
                className="w-full py-2.5 px-4 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 font-label text-sm font-semibold cursor-pointer transition-opacity duration-150"
              >
                Save Session &amp; Update Load
              </button>

              {sessionSavedMsg && (
                <p className="font-body text-xs text-light-optimal-text dark:text-dark-optimal-text text-center">
                  {sessionSavedMsg}
                </p>
              )}
            </section>
          </div>

          {/* Recent Logged Sessions */}
          <section className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-xl p-5 flex flex-col gap-3">
            <h3 className="font-title text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
              Recent Logged Sessions
            </h3>
            <div className="divide-y divide-light-outline dark:divide-dark-outline">
              {sessions.slice(0, 5).map((s) => (
                <div
                  key={s.id}
                  className="py-2.5 flex flex-wrap items-center justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-title font-semibold text-light-on-surface dark:text-dark-on-surface">
                      {s.prescription}
                    </p>
                    <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {s.dateLabel} · {s.eventGroup}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <span>{s.intensity}</span>
                    <span>{s.attendeeCount} present</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: ATHLETE DRILL-DOWN */}
      {coachTab === 'drilldown' && drilldownAthlete && (
        <div role="tabpanel" className="flex flex-col gap-4">
          {/* Quick Athlete Switcher */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {squadAthletes.map((a) => {
              const active = a.id === drilldownAthlete.id;
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => openDrilldown(a.id)}
                  className={`px-3 py-1.5 rounded-lg font-label text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer border transition-colors duration-150 ${
                    active
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary'
                      : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border-light-outline dark:border-dark-outline hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {a.shortName} · {a.acwr.toFixed(2)}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 flex flex-col gap-4">
              <section className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-xl p-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <AthleteAvatar
                    src={drilldownAthlete.avatar}
                    alt={drilldownAthlete.name}
                    initials={drilldownAthlete.initials}
                    size="md"
                  />
                  <div className="min-w-0">
                    <h2 className="font-title text-base font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                      {drilldownAthlete.name}
                    </h2>
                    <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate mt-0.5">
                      {drilldownAthlete.eventGroup} · {drilldownAthlete.universityCode} · Coach-Confirmed{' '}
                      {drilldownAthlete.attendancePct}% attendance
                    </p>
                  </div>
                </div>
                <span
                  className={`font-mono text-xs font-semibold tabular-nums px-3 py-1 rounded-full whitespace-nowrap shrink-0 ${getRiskBadgeClasses(
                    drilldownAthlete.riskLevel
                  )}`}
                >
                  ACWR {drilldownAthlete.acwr.toFixed(2)}
                </span>
              </section>

              <section className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-xl p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-title text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                    ACWR Trend (4 Weeks)
                  </h3>
                  <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap">
                    Sweet spot: 0.8–1.3
                  </span>
                </div>

                <AcwrChart values={drilldownAthlete.acwrWeekly} />

                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline">
                  <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Form Score History
                  </span>
                  <span className="font-mono text-sm font-semibold tabular-nums text-light-on-surface dark:text-dark-on-surface">
                    {drilldownAthlete.formHistory}
                  </span>
                </div>
              </section>
            </div>

            <section className="lg:col-span-6 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-xl p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <h3 className="font-title text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Form Check Overlay
                </h3>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowOverlayLandmarks((prev) => !prev)}
                    className="font-label text-xs font-semibold text-light-primary dark:text-dark-accent-gold hover:underline cursor-pointer"
                  >
                    {showOverlayLandmarks ? 'Hide Skeleton' : 'Show Skeleton'}
                  </button>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-light-optimal-bg dark:bg-dark-optimal-bg text-light-optimal-text dark:text-dark-optimal-text font-label text-xs font-semibold tabular-nums whitespace-nowrap">
                    14-day freshness: {drilldownAthlete.freshnessDaysLeft}d left
                  </span>
                </div>
              </div>

              <GaitOverlay
                alt={`${drilldownAthlete.name} side-view running gait frame`}
                overlayLabel={`${drilldownAthlete.witnessStatus} · Score ${drilldownAthlete.formScore}/100`}
                riskLevel={drilldownAthlete.riskLevel}
                showLandmarks={showOverlayLandmarks}
                compact
              />

              <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline rounded-lg p-3.5 flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-light-primary dark:text-dark-accent-gold">
                  AI Coaching Cue
                </span>
                <p className="font-body text-sm text-light-on-surface dark:text-dark-on-surface leading-relaxed">
                  {drilldownAthlete.coachingCue}
                </p>
              </div>

              <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Decision-support only — not medical diagnosis.
              </p>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
