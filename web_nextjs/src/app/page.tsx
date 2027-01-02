import Link from 'next/link';
import { ArrowRight, ShieldCheck, TrendingUp, Users } from 'lucide-react';
import { TrustBadge } from '@/components/TrustBadge';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-b border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border-2 border-white/90 text-light-accent-gold">
              <TrendingUp className="h-4 w-4" strokeWidth={2.4} aria-hidden />
            </span>
            <span className="font-headline text-xl font-bold tracking-tight">
              KinetiQ
            </span>
            <span className="hidden sm:inline text-xs text-white/75">
              University Track Analytics
            </span>
          </div>
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white text-light-primary px-4 py-2 font-label text-xs font-semibold hover:bg-light-surface-container-low transition-colors"
          >
            <span>Sign In</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 flex flex-col gap-12">
        <section className="max-w-3xl flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-2">
            <TrustBadge value="coach_verified" />
            <TrustBadge value="organizer_verified" />
            <TrustBadge value="coach_witnessed" />
          </div>
          <h1 className="font-headline text-4xl sm:text-5xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface leading-tight">
            Squad Load Guard &amp; Verified Track Athlete Passports
          </h1>
          <p className="font-body text-base sm:text-lg text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
            Built for Sri Lankan university track &amp; field. Coaches monitor
            workload spikes and review athlete proof documents, while external
            scouts discover public, verified sprint and distance talent with
            strict privacy boundaries.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-lg bg-light-primary dark:bg-dark-primary text-white px-5 py-3 font-label text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              <span>Coach / Scout Login</span>
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              href="/coach/dashboard"
              className="inline-flex items-center gap-2 rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container px-5 py-3 font-label text-sm font-semibold text-light-on-surface dark:text-dark-on-surface hover:border-light-primary transition-colors"
            >
              <span>Open Coach Portal</span>
            </Link>
            <Link
              href="/scout/discover"
              className="inline-flex items-center gap-2 rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container px-5 py-3 font-label text-sm font-semibold text-light-on-surface dark:text-dark-on-surface hover:border-light-primary transition-colors"
            >
              <span>Explore Scout Portal</span>
            </Link>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <article className="rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-6 flex flex-col gap-4">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-primary dark:text-dark-accent-gold border border-light-outline dark:border-dark-outline">
              <Users className="h-5 w-5" aria-hidden />
            </div>
            <div className="flex flex-col gap-1.5">
              <h2 className="font-headline text-xl font-bold text-light-on-surface dark:text-dark-on-surface">
                Coach Readiness Dashboard
              </h2>
              <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                Track 28-day ACWR workload trends from coach-logged squad
                sessions, inspect decision-support risk reasons, verify athlete
                PB proof PDFs/photos, and review Form Check overlay clips.
              </p>
            </div>
            <Link
              href="/coach/dashboard"
              className="inline-flex items-center gap-1.5 font-label text-sm font-semibold text-light-primary dark:text-dark-accent-gold hover:underline mt-auto"
            >
              <span>Go to Readiness Dashboard</span>
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </article>

          <article className="rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-6 flex flex-col gap-4">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#E6F3F5] text-[#0E7C8B] dark:bg-[#0D2E33] dark:text-[#5FD1DF]">
              <ShieldCheck className="h-5 w-5" aria-hidden />
            </div>
            <div className="flex flex-col gap-1.5">
              <h2 className="font-headline text-xl font-bold text-light-on-surface dark:text-dark-on-surface">
                External Scout Portal
              </h2>
              <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                Discover verified university athletes by event and university,
                view public-only Track Athlete Passports with PDF export, and
                manage your shortlist—with private ACWR and injury flags
                strictly excluded.
              </p>
            </div>
            <Link
              href="/scout/discover"
              className="inline-flex items-center gap-1.5 font-label text-sm font-semibold text-[#0E7C8B] dark:text-[#5FD1DF] hover:underline mt-auto"
            >
              <span>Go to Scout Discovery</span>
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </article>
        </section>
      </main>
    </div>
  );
}
