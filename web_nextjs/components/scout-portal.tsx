'use client';

import React, { useMemo, useState } from 'react';
import { Printer, Search, ShieldCheck, X } from 'lucide-react';
import { useKinetiq } from '@/components/kinetiq-provider';
import { AthleteAvatar } from '@/components/athlete-avatar';
import { FormTrendChart } from '@/components/acwr-chart';
import { AthleteProfile, ScoutTabId } from '@/lib/kinetiq-data';

const SCOUT_TABS: { id: ScoutTabId; label: string }[] = [
  { id: 'discover', label: 'Discover' },
  { id: 'passport', label: 'Public Passport' },
];

const EVENT_FILTERS = [
  { id: 'All', label: 'All Events' },
  { id: '100m', label: '100m' },
  { id: '400m', label: '400m' },
  { id: '800m', label: '800m' },
  { id: '100mH', label: 'Hurdles' },
];

function matchesSmartQuery(athlete: AthleteProfile, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;

  const haystack = `${athlete.name} ${athlete.university} ${athlete.universityCode} ${athlete.eventGroup} ${athlete.eventsLabel} ${athlete.ageGroup} ${athlete.primaryPbTime} ${athlete.verificationTier}`.toLowerCase();

  // Check smart time constraint like "under 51s" or "under 12s"
  const underMatch = q.match(/under\s+(\d+(?:\.\d+)?)\s*s?/);
  if (underMatch) {
    const limit = parseFloat(underMatch[1]);
    if (!Number.isNaN(limit) && athlete.primaryPbSeconds >= limit) {
      return false;
    }
  }

  // Check event tokens in smart query
  const explicitEvents = ['100mh', '400m', '800m', '100m', '200m'].filter((ev) =>
    q.includes(ev)
  );
  if (explicitEvents.length > 0) {
    const eventHit = explicitEvents.some((ev) =>
      `${athlete.eventGroup} ${athlete.eventsLabel}`.toLowerCase().includes(ev)
    );
    if (!eventHit) return false;
  }

  if (q.includes('verified') && athlete.verificationTier === 'Self-Reported') {
    return false;
  }

  if (q.includes('u23') && athlete.ageGroup !== 'U23') {
    return false;
  }

  // Ignore helper words so phrases like "verified U23 400m runners under 51s" match naturally
  const stopWords = new Set([
    'verified',
    'u23',
    'runners',
    'runner',
    'athletes',
    'athlete',
    'under',
    'sprinters',
    'sprinter',
    'hurdlers',
    'with',
    'and',
    'for',
    'in',
  ]);
  const tokens = q
    .split(/\s+/)
    .filter((w) => w && !stopWords.has(w) && !/^\d+(?:\.\d+)?s?$/.test(w));

  if (tokens.length === 0) return true;
  return tokens.every((token) => haystack.includes(token));
}

export function ScoutPortal() {
  const {
    scoutTab,
    setScoutTab,
    athletes,
    selectedPassportId,
    openPassport,
    shortlistIds,
    toggleShortlist,
    contactRequestedIds,
    requestCoachContact,
  } = useKinetiq();

  const [searchQuery, setSearchQuery] = useState('');
  const [eventFilter, setEventFilter] = useState('All');

  // Enforce 2-layer privacy: only athletes who opted into Verified Scouts appear in Discover
  const discoverableAthletes = useMemo(
    () => athletes.filter((a) => a.visibility === 'Verified Scouts'),
    [athletes]
  );

  const filteredAthletes = useMemo(
    () =>
      discoverableAthletes.filter((athlete) => {
        const matchesEvent =
          eventFilter === 'All' || athlete.eventGroup === eventFilter;
        const matchesQuery = matchesSmartQuery(athlete, searchQuery);
        return matchesEvent && matchesQuery;
      }),
    [discoverableAthletes, eventFilter, searchQuery]
  );

  const shortlistedAthletes = useMemo(
    () =>
      shortlistIds
        .map((id) => athletes.find((a) => a.id === id))
        .filter((a): a is AthleteProfile => Boolean(a)),
    [shortlistIds, athletes]
  );

  const passportAthlete =
    discoverableAthletes.find((a) => a.id === selectedPassportId) ||
    discoverableAthletes[0];

  const kavindaHidden = !discoverableAthletes.some(
    (a) => a.id === 'kavinda-perera'
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header + Sub-Tabs */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="font-headline text-2xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
            Scout Talent Discovery
          </h1>
          <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Verified Sri Lankan University Track Passports · SLUG 2026
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Scout sections"
          className="flex items-center gap-1 p-1 rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline w-full md:w-80 shrink-0"
        >
          {SCOUT_TABS.map((tab) => {
            const active = scoutTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setScoutTab(tab.id)}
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

      {/* TAB 1: DISCOVER + PERSISTENT SHORTLIST DRAWER */}
      {scoutTab === 'discover' && (
        <div
          role="tabpanel"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          {/* Left 8 Cols: Search + Filters + Runner Grid */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            <div className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-xl p-5 flex flex-col gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Smart Scout Search
                </span>
                <div className="relative flex items-center">
                  <Search
                    className="w-4 h-4 absolute left-3 text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="verified U23 400m runners under 51s"
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-body text-sm focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                </div>
              </label>

              <div className="flex items-center gap-2 flex-wrap">
                {EVENT_FILTERS.map((ef) => {
                  const active = eventFilter === ef.id;
                  return (
                    <button
                      key={ef.id}
                      type="button"
                      onClick={() => setEventFilter(ef.id)}
                      className={`px-3 py-1 rounded-full font-label text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors duration-150 ${
                        active
                          ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                          : 'bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface hover:border-light-primary/60'
                      }`}
                    >
                      {ef.label}
                    </button>
                  );
                })}
              </div>

              {kavindaHidden && (
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Note: Kavinda Perera&apos;s passport is currently hidden by
                  athlete privacy settings.
                </p>
              )}
            </div>

            {filteredAthletes.length === 0 ? (
              <div className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-xl p-10 text-center flex flex-col items-center gap-2">
                <p className="font-title text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                  No verified athletes match your filter
                </p>
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Try clearing the search query or selecting All Events.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setEventFilter('All');
                  }}
                  className="mt-2 px-4 py-1.5 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredAthletes.map((athlete) => {
                  const isShortlisted = shortlistIds.includes(athlete.id);
                  return (
                    <article
                      key={athlete.id}
                      className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-xl p-5 flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {athlete.avatar && (
                            <AthleteAvatar
                              src={athlete.avatar}
                              alt={athlete.name}
                              initials={athlete.initials}
                              size="sm"
                            />
                          )}
                          <div className="min-w-0">
                            <h2 className="font-title text-sm font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                              {athlete.name} · {athlete.ageGroup}
                            </h2>
                            <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5 truncate">
                              {athlete.universityCode} · {athlete.eventGroup}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono text-sm font-semibold tabular-nums text-light-on-surface dark:text-dark-on-surface shrink-0">
                          {athlete.primaryPbTime}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-accent-gold dark:border-dark-accent-gold text-light-on-surface dark:text-dark-on-surface font-label text-xs font-semibold whitespace-nowrap">
                          {athlete.verificationTier}
                        </span>
                        <span className="font-mono text-xs tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                          Form {athlete.formScore}/100
                        </span>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-3 border-t border-light-outline dark:border-dark-outline">
                        <button
                          type="button"
                          onClick={() => toggleShortlist(athlete.id)}
                          className={`px-3 py-1.5 rounded-lg border font-label text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors duration-150 ${
                            isShortlisted
                              ? 'border-light-primary dark:border-dark-primary bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-primary dark:text-dark-accent-gold'
                              : 'border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface hover:border-light-primary/60'
                          }`}
                        >
                          {isShortlisted ? 'Shortlisted' : 'Shortlist'}
                        </button>
                        <button
                          type="button"
                          onClick={() => openPassport(athlete.id)}
                          className="px-3 py-1.5 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 font-label text-xs font-semibold whitespace-nowrap cursor-pointer transition-opacity duration-150"
                        >
                          View Passport
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right 4 Cols: Persistent Shortlist Drawer */}
          <aside className="lg:col-span-4 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-lg font-semibold text-light-on-surface dark:text-dark-on-surface">
                Shortlist Drawer
              </h2>
              <span className="inline-flex items-center justify-center min-w-6 h-6 px-2 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-xs font-semibold tabular-nums">
                {shortlistedAthletes.length}
              </span>
            </div>

            {shortlistedAthletes.length === 0 ? (
              <div className="py-8 px-4 text-center rounded-lg border border-dashed border-light-outline dark:border-dark-outline">
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Shortlist athletes from Discover to request coach contact.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {shortlistedAthletes.map((athlete) => {
                  const requested = contactRequestedIds.includes(athlete.id);
                  return (
                    <div
                      key={athlete.id}
                      className="p-3.5 rounded-lg border border-light-outline dark:border-dark-outline flex flex-col gap-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-title text-sm font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                            {athlete.name}
                          </h3>
                          <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5 tabular-nums">
                            {athlete.universityCode} · {athlete.eventGroup} (
                            {athlete.primaryPbTime})
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono text-xs font-semibold tabular-nums text-light-on-surface dark:text-dark-on-surface">
                            {athlete.formScore}/100
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleShortlist(athlete.id)}
                            aria-label={`Remove ${athlete.name} from shortlist`}
                            className="p-1 rounded hover:bg-light-surface dark:hover:bg-dark-surface text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={requested}
                        onClick={() => requestCoachContact(athlete.id)}
                        className={`w-full py-2 px-3 rounded-lg font-label text-xs font-semibold transition-colors duration-150 ${
                          requested
                            ? 'bg-light-optimal-bg dark:bg-dark-optimal-bg text-light-optimal-text dark:text-dark-optimal-text cursor-default'
                            : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 cursor-pointer'
                        }`}
                      >
                        {requested
                          ? 'Contact Request Sent'
                          : 'Request Coach Contact'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </aside>
        </div>
      )}

      {/* TAB 2: PUBLIC ATHLETE PASSPORT */}
      {scoutTab === 'passport' && (
        <div role="tabpanel" className="flex flex-col gap-4">
          <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
            <div className="flex items-center gap-2.5">
              <ShieldCheck
                className="w-4 h-4 text-light-primary dark:text-dark-accent-gold shrink-0"
                aria-hidden="true"
              />
              <p className="font-body text-sm text-light-on-surface dark:text-dark-on-surface">
                2-Layer Privacy Enforced: Private ACWR and injury-risk alerts
                are never exposed on Scout Passports.
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:border-light-primary font-label text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print / Save PDF</span>
            </button>
          </div>

          {!passportAthlete ? (
            <div className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-xl p-10 text-center">
              <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No public passports are currently visible to scouts.
              </p>
            </div>
          ) : (
            <article className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline rounded-xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 flex flex-col gap-5">
                <header className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-headline text-2xl font-bold text-light-on-surface dark:text-dark-on-surface">
                      {passportAthlete.name}
                    </h2>
                    <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                      {passportAthlete.universityCode} ·{' '}
                      {passportAthlete.eventGroup} · {passportAthlete.ageGroup}
                    </p>
                  </div>
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-accent-gold dark:border-dark-accent-gold font-label text-xs font-semibold text-light-on-surface dark:text-dark-on-surface whitespace-nowrap shrink-0">
                    {passportAthlete.verificationTier}
                  </span>
                </header>

                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-sm font-semibold text-light-on-surface dark:text-dark-on-surface mb-1">
                    Verified Personal Bests
                  </h3>
                  {passportAthlete.personalBests.map((pb) => (
                    <div
                      key={pb.id}
                      className="flex items-center justify-between gap-3 py-2.5 border-b border-light-outline dark:border-dark-outline last:border-b-0"
                    >
                      <span className="font-body text-sm text-light-on-surface dark:text-dark-on-surface">
                        {pb.event} · {pb.meet} ({pb.tier})
                      </span>
                      <span className="font-mono text-sm font-semibold tabular-nums text-light-on-surface dark:text-dark-on-surface shrink-0">
                        {pb.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-title text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                      Form Check Trend
                    </h3>
                    <span className="font-mono text-sm font-semibold tabular-nums text-light-optimal-text dark:text-dark-optimal-text">
                      {passportAthlete.formScore} / 100
                    </span>
                  </div>
                  <FormTrendChart values={passportAthlete.formTrend} />
                  <span className="inline-flex self-start items-center px-2.5 py-1 rounded-full bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline font-label text-xs font-semibold">
                    {passportAthlete.witnessStatus} Clip
                  </span>
                </div>

                <div className="bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline rounded-lg p-4 flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-light-primary dark:text-dark-accent-gold">
                    AI Scouting Summary
                  </span>
                  <p className="font-body text-sm text-light-on-surface dark:text-dark-on-surface leading-relaxed">
                    {passportAthlete.scoutingSummary}
                  </p>
                </div>
              </div>
            </article>
          )}
        </div>
      )}
    </div>
  );
}
