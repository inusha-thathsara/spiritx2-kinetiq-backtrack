'use client';

import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, ClipboardCheck } from 'lucide-react';
import {
  createSquadSession,
  fetchCoachReadinessTeam,
  fetchSquadSessions,
} from '@/lib/api';
import type { CoachReadinessAthlete, SquadSession } from '@/lib/types';

export default function CoachSessionsPage() {
  const [roster, setRoster] = useState<CoachReadinessAthlete[]>([]);
  const [sessions, setSessions] = useState<SquadSession[]>([]);
  const [date, setDate] = useState('2026-12-27');
  const [title, setTitle] = useState('Speed Endurance — 6 × 150m (3 min rest)');
  const [distanceM, setDistanceM] = useState(900);
  const [intensityPct, setIntensityPct] = useState(90);
  const [presentIds, setPresentIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([fetchCoachReadinessTeam(), fetchSquadSessions()]).then(
      ([teamRes, sesRes]) => {
        if (!active) return;
        setRoster(teamRes.data.athletes);
        setPresentIds(teamRes.data.athletes.map((a) => a.athlete_id));
        setSessions(sesRes.data);
        if (teamRes.source === 'mock' || sesRes.source === 'mock') {
          setNotice(sesRes.notice ?? teamRes.notice ?? null);
        }
      }
    );
    return () => {
      active = false;
    };
  }, []);

  const toggleAttendee = (id: string) => {
    setFeedback(null);
    setPresentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (presentIds.length === 0) {
      setFeedback('Select at least one athlete present at this session.');
      return;
    }
    setSaving(true);
    setFeedback(null);

    const res = await createSquadSession({
      date,
      title: title.trim() || 'Squad Track Session',
      distance_m: Number(distanceM) || 0,
      intensity_pct: Number(intensityPct) || 0,
      attendee_ids: presentIds,
    });

    setSessions((prev) => [res.data, ...prev]);
    setSaving(false);
    setFeedback(
      `Session logged with ${res.data.confirmed_attendance_count} confirmed athlete${
        res.data.confirmed_attendance_count === 1 ? '' : 's'
      }. Rolling workload updated.`
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-headline text-2xl sm:text-3xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
          Squad Sessions &amp; 1-Click Attendance
        </h1>
        <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
          Log coach-run track sessions to update Session Load Guard—no daily
          athlete wellness check-ins required.
        </p>
      </div>

      {notice && (
        <div className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low px-3.5 py-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {notice}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        <section className="lg:col-span-6 rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-5 flex flex-col gap-4">
          <h2 className="font-headline text-lg font-bold text-light-on-surface dark:text-dark-on-surface">
            Log Squad Workout
          </h2>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-xs font-semibold">Date</span>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-xs font-semibold">
              Session Title &amp; Intervals
            </span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="6 × 150m (3 min rest)"
              className="w-full rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
            />
          </label>

          <div className="grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold">
                Total Distance (m)
              </span>
              <input
                type="number"
                min={50}
                step={10}
                required
                value={distanceM}
                onChange={(e) => setDistanceM(Number(e.target.value))}
                className="w-full rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 font-mono text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold">
                Intensity (%)
              </span>
              <input
                type="number"
                min={40}
                max={100}
                required
                value={intensityPct}
                onChange={(e) => setIntensityPct(Number(e.target.value))}
                className="w-full rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 font-mono text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </label>
          </div>
        </section>

        <section className="lg:col-span-6 rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-lg font-bold text-light-on-surface dark:text-dark-on-surface flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-light-primary" aria-hidden />
              <span>1-Click Attendance</span>
            </h2>
            <span className="font-mono text-xs font-semibold tabular-nums text-light-on-surface-variant">
              {presentIds.length} / {roster.length} present
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {roster.map((athlete) => {
              const checked = presentIds.includes(athlete.athlete_id);
              return (
                <label
                  key={athlete.athlete_id}
                  className={`flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 cursor-pointer transition-colors ${
                    checked
                      ? 'border-[#166534]/40 bg-[#EEF6EC] dark:bg-[#0F2E1E]'
                      : 'border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAttendee(athlete.athlete_id)}
                      className="sr-only"
                    />
                    <span
                      className={`inline-flex h-5 w-5 items-center justify-center rounded border shrink-0 ${
                        checked
                          ? 'border-[#166534] bg-[#166534] text-white'
                          : 'border-light-outline bg-white dark:bg-dark-surface-container'
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5" aria-hidden />}
                    </span>
                    <div className="min-w-0">
                      <p className="font-title text-sm font-semibold truncate">
                        {athlete.name}
                      </p>
                      <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {athlete.events.join(' / ')}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-light-on-surface-variant">
                    {checked ? 'Present' : 'Absent'}
                  </span>
                </label>
              );
            })}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-light-primary dark:bg-dark-primary px-4 py-2.5 font-label text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saving session...' : 'Save Session & Update Load'}
          </button>

          {feedback && (
            <p className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-light-optimal-text dark:text-dark-optimal-text">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
              <span>{feedback}</span>
            </p>
          )}
        </section>
      </form>

      {/* Logged Sessions History */}
      <section className="rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-5 flex flex-col gap-3">
        <h2 className="font-headline text-lg font-bold text-light-on-surface dark:text-dark-on-surface">
          Recent Squad Sessions
        </h2>
        <div className="divide-y divide-light-outline dark:divide-dark-outline">
          {sessions.map((ses) => (
            <div
              key={ses.id}
              className="py-3 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="font-title text-sm font-semibold">{ses.title}</p>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono">
                  {ses.date}
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span>{ses.distance_m}m</span>
                <span>{ses.intensity_pct}%</span>
                <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {ses.confirmed_attendance_count} confirmed
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
