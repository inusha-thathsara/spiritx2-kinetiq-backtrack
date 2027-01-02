'use client';

import React, { useState } from 'react';
import { Paperclip, RotateCcw, Upload, Video } from 'lucide-react';
import { useKinetiq } from '@/components/kinetiq-provider';
import { AthleteAvatar } from '@/components/athlete-avatar';
import { GaitOverlay } from '@/components/gait-overlay';
import { VisibilityMode } from '@/lib/kinetiq-data';

const VISIBILITY_OPTIONS: VisibilityMode[] = [
  'Private',
  'Coach-Only',
  'Verified Scouts',
];

export function AthleteView() {
  const {
    athletes,
    updateAthleteVisibility,
    submitPersonalBest,
    gaitClip,
    uploadGaitClip,
    resetGaitClipPreview,
  } = useKinetiq();

  const [clipMode, setClipMode] = useState<'overlay' | 'metrics'>('overlay');
  const [pbEvent, setPbEvent] = useState('');
  const [pbTime, setPbTime] = useState('');
  const [pbMeet, setPbMeet] = useState('');
  const [proofFileName, setProofFileName] = useState<string | null>(null);
  const [submittedNote, setSubmittedNote] = useState<string | null>(null);

  const athlete =
    athletes.find((a) => a.id === 'kavinda-perera') || athletes[0];

  const handleClipChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadGaitClip(file);
    }
    e.target.value = '';
  };

  const handleProofFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProofFileName(file.name);
    }
  };

  const handlePbSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitPersonalBest({
      athleteId: athlete.id,
      event: pbEvent.trim() || '100m',
      time: pbTime.trim() || '11.09s',
      meet: pbMeet.trim() || 'Scorecard Attached',
      proofLabel: proofFileName || 'Scorecard PDF',
    });
    setPbEvent('');
    setPbTime('');
    setPbMeet('');
    setProofFileName(null);
    setSubmittedNote('Submitted for Coach verification queue.');
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Athlete Header */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <AthleteAvatar
            src={athlete.avatar}
            alt={athlete.name}
            initials={athlete.initials}
            size="lg"
          />
          <div>
            <h1 className="font-headline text-2xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
              Form Check &amp; Athlete Passport
            </h1>
            <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              {athlete.name} · {athlete.eventsLabel} · {athlete.university}
            </p>
          </div>
        </div>
        <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
          Zero daily check-ins · ~5 min/month
        </span>
      </section>

      {/* 12-Col Split: Form Check (7 cols) + Privacy & PBs (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 Cols */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <section className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline rounded-xl p-4 flex items-start gap-3">
            <Video
              className="w-5 h-5 text-light-accent-gold dark:text-dark-accent-gold shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-0.5">
              <h2 className="font-label text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                Side-View Framing Guide (10–15s)
              </h2>
              <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                Place phone 6–8m perpendicular to the straight lane at waist
                height. Keep full body in frame with steady lighting.
              </p>
            </div>
          </section>

          <section className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
                Latest Gait Clip
              </h2>

              <div className="flex items-center gap-2">
                {gaitClip.fileName && (
                  <button
                    type="button"
                    onClick={resetGaitClipPreview}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface font-label text-xs font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                )}
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 font-label text-xs font-semibold cursor-pointer whitespace-nowrap transition-opacity duration-150">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Upload 10–15s Clip</span>
                  <input
                    type="file"
                    accept="video/*,image/*"
                    className="sr-only"
                    onChange={handleClipChange}
                  />
                </label>
              </div>
            </div>

            {gaitClip.fileName && (
              <p className="font-body text-xs text-light-optimal-text dark:text-dark-optimal-text">
                Clip queued ({gaitClip.fileName}) — 2D pose landmarks extracted (
                {gaitClip.confidence}% confidence).
              </p>
            )}

            <div
              role="tablist"
              aria-label="Clip view mode"
              className="flex items-center gap-1 p-1 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline w-full sm:w-72"
            >
              <button
                type="button"
                role="tab"
                aria-selected={clipMode === 'overlay'}
                onClick={() => setClipMode('overlay')}
                className={`flex-1 py-1.5 px-3 rounded-md font-label text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors duration-150 ${
                  clipMode === 'overlay'
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                Annotated Overlay
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={clipMode === 'metrics'}
                onClick={() => setClipMode('metrics')}
                className={`flex-1 py-1.5 px-3 rounded-md font-label text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors duration-150 ${
                  clipMode === 'metrics'
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                Raw Metrics
              </button>
            </div>

            {clipMode === 'overlay' ? (
              <div className="flex flex-col gap-3">
                <GaitOverlay
                  imageSrc={
                    gaitClip.previewUrl && !gaitClip.isVideo
                      ? gaitClip.previewUrl
                      : '/images/track_gait_frame.jpg'
                  }
                  videoSrc={
                    gaitClip.previewUrl && gaitClip.isVideo
                      ? gaitClip.previewUrl
                      : null
                  }
                  alt="Side-view sprint gait clip with pose overlay"
                  overlayLabel={`Form Score ${athlete.formScore}/100 · Confidence ${gaitClip.confidence}%`}
                  riskLevel={athlete.riskLevel}
                  showLandmarks
                />

                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline font-label text-xs font-semibold">
                    {gaitClip.witnessStatus}
                  </span>
                  <span className="font-body text-xs font-medium text-light-optimal-text dark:text-dark-optimal-text tabular-nums">
                    14-day freshness: {gaitClip.freshnessDaysLeft}d left
                  </span>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline">
                  <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Trunk Lean
                  </span>
                  <p className="font-mono text-base font-semibold tabular-nums text-light-on-surface dark:text-dark-on-surface mt-1">
                    {athlete.gaitMetrics.trunkLean}
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline">
                  <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Foot-Strike Extension
                  </span>
                  <p className="font-mono text-base font-semibold tabular-nums text-light-caution-text dark:text-dark-caution-text mt-1">
                    {athlete.gaitMetrics.footStrikeExtension}
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline">
                  <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Knee Drive Angle
                  </span>
                  <p className="font-mono text-base font-semibold tabular-nums text-light-optimal-text dark:text-dark-optimal-text mt-1">
                    {athlete.gaitMetrics.kneeDriveAngle}
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline">
                  <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Step Cadence
                  </span>
                  <p className="font-mono text-base font-semibold tabular-nums text-light-on-surface dark:text-dark-on-surface mt-1">
                    {athlete.gaitMetrics.stepCadence}
                  </p>
                </div>
              </div>
            )}

            <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Decision-support only — not medical diagnosis.
            </p>
          </section>
        </div>

        {/* Right 5 Cols: Privacy + PBs & Proof */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <section className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-xl p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
                Passport Visibility
              </h2>
              <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                2-Layer enforced
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {VISIBILITY_OPTIONS.map((option) => {
                const active = athlete.visibility === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => updateAthleteVisibility(athlete.id, option)}
                    aria-pressed={active}
                    className={`py-2 px-2 rounded-lg border font-label text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors duration-150 ${
                      active
                        ? 'border-light-primary dark:border-dark-primary bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-light-primary/60'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-xl p-5 flex flex-col gap-4">
            <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
              Personal Bests &amp; Proof
            </h2>

            <div className="flex flex-col divide-y divide-light-outline dark:divide-dark-outline">
              {athlete.personalBests.map((pb) => {
                const verified = pb.tier !== 'Self-Reported';
                return (
                  <div
                    key={pb.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0"
                  >
                    <div className="min-w-0">
                      <p className="font-title text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                        {pb.event} ·{' '}
                        <span className="font-mono tabular-nums">{pb.time}</span>
                      </p>
                      <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate mt-0.5">
                        {pb.meet}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full font-label text-xs font-semibold whitespace-nowrap shrink-0 ${
                        verified
                          ? 'bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-accent-gold dark:border-dark-accent-gold text-light-on-surface dark:text-dark-on-surface'
                          : 'bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {pb.tier}
                    </span>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={handlePbSubmit}
              className="flex flex-col gap-2.5 pt-2 border-t border-light-outline dark:border-dark-outline"
            >
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={pbEvent}
                  onChange={(e) => setPbEvent(e.target.value)}
                  placeholder="Event (100m)"
                  aria-label="Event"
                  className="px-3 py-2 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-body text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
                <input
                  type="text"
                  value={pbTime}
                  onChange={(e) => setPbTime(e.target.value)}
                  placeholder="Time (11.09s)"
                  aria-label="Time"
                  className="px-3 py-2 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-mono text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={pbMeet}
                  onChange={(e) => setPbMeet(e.target.value)}
                  placeholder="Meet name (optional)"
                  aria-label="Meet name"
                  className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-body text-xs focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
                <label className="px-2.5 py-2 rounded-lg border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-light-primary font-label text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0">
                  {proofFileName ? 'File Added' : 'Add PDF'}
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    className="sr-only"
                    onChange={handleProofFileChange}
                  />
                </label>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-light-primary dark:border-dark-primary text-light-primary dark:text-dark-accent-gold font-label text-xs font-semibold hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low cursor-pointer transition-colors duration-150"
              >
                <Paperclip className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Attach Proof &amp; Submit PB</span>
              </button>

              {submittedNote && (
                <p className="font-body text-xs text-light-optimal-text dark:text-dark-optimal-text text-center">
                  {submittedNote}
                </p>
              )}
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
