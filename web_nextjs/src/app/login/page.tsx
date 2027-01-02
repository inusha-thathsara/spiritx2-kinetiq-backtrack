'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ShieldCheck, TrendingUp, Users } from 'lucide-react';
import { getApiUrl, login } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('coach@uom.lk');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setNotice(null);
    const result = await login({ email, password });
    setSubmitting(false);

    if (result.notice) {
      setNotice(result.notice);
    }

    if (result.data.user.role === 'scout') {
      router.push('/scout/discover');
    } else {
      router.push('/coach/dashboard');
    }
  };

  const apiConfigured = Boolean(getApiUrl());

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 bg-light-surface dark:bg-dark-surface">
      <div className="w-full max-w-md flex flex-col gap-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary self-start"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          <span>Back to KinetiQ</span>
        </Link>

        <div className="rounded-xl border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container p-6 sm:p-8 flex flex-col gap-6 shadow-sm">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2.5 text-light-primary dark:text-dark-accent-gold">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-light-primary dark:bg-dark-primary text-white">
                <TrendingUp className="h-4 w-4" strokeWidth={2.4} aria-hidden />
              </span>
              <span className="font-headline text-xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface">
                KinetiQ Sign In
              </span>
            </div>
            <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Access the Coach Readiness Dashboard or External Scout Discovery
              Portal.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                Email Address
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="coach@uom.lk"
                className="w-full rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2.5 text-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                Password
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2.5 text-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-light-primary dark:bg-dark-primary px-4 py-2.5 font-label text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60 cursor-pointer transition-opacity"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {notice && (
            <p className="rounded-lg bg-light-caution-bg text-light-caution-text px-3 py-2 text-xs">
              {notice}
            </p>
          )}

          <div className="pt-4 border-t border-light-outline dark:border-dark-outline flex flex-col gap-2.5">
            <span className="font-label text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Quick Demo Entry
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/coach/dashboard"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-light-outline dark:border-dark-outline px-3 py-2 font-label text-xs font-semibold text-light-on-surface dark:text-dark-on-surface hover:border-light-primary transition-colors"
              >
                <Users className="h-3.5 w-3.5" aria-hidden />
                <span>Coach View</span>
              </Link>
              <Link
                href="/scout/discover"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#0E7C8B]/40 bg-[#E6F3F5]/60 px-3 py-2 font-label text-xs font-semibold text-[#0E7C8B] dark:bg-[#0D2E33] dark:text-[#5FD1DF] hover:border-[#0E7C8B] transition-colors"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                <span>Scout View</span>
              </Link>
            </div>
            <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              API endpoint:{' '}
              <code className="font-mono">
                {apiConfigured ? getApiUrl() : 'Not set (using mock fallback)'}
              </code>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
