'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Moon, Sun, TrendingUp } from 'lucide-react';

interface NavLinkItem {
  href: string;
  label: string;
}

const COACH_LINKS: NavLinkItem[] = [
  { href: '/coach/dashboard', label: 'Readiness' },
  { href: '/coach/sessions', label: 'Sessions' },
  { href: '/coach/athletes/ath-demo-001', label: 'Athlete Drill-Down' },
];

const SCOUT_LINKS: NavLinkItem[] = [
  { href: '/scout/discover', label: 'Discover' },
  { href: '/scout/athletes/ath-demo-001', label: 'Passport' },
  { href: '/scout/shortlist', label: 'Shortlist' },
];

export function PortalNav({ portal }: { portal: 'coach' | 'scout' }) {
  const pathname = usePathname();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'));
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    if (next) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('kinetiq_theme', next ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  };

  const links = portal === 'coach' ? COACH_LINKS : SCOUT_LINKS;
  const portalLabel = portal === 'coach' ? 'Coach Portal' : 'Scout Portal';

  return (
    <header className="no-print sticky top-0 z-20 bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-b border-white/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <Link
            href="/"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border-2 border-white/90 text-light-accent-gold">
              <TrendingUp className="h-4 w-4" strokeWidth={2.4} aria-hidden />
            </span>
            <span className="font-headline text-lg font-bold tracking-tight">
              KinetiQ
            </span>
          </Link>
          <span className="hidden sm:inline-flex items-center rounded-full bg-white/15 px-2.5 py-0.5 font-label text-xs font-semibold">
            {portalLabel}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <nav
            aria-label={`${portalLabel} navigation`}
            className="flex items-center gap-1 rounded-full bg-white/15 p-1 overflow-x-auto"
          >
            {links.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href.includes('/athletes/') &&
                  pathname.includes('/athletes/'));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-1.5 rounded-full font-label text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'bg-white text-light-primary shadow-sm'
                      : 'text-white/85 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <Link
            href="/login"
            className="hidden md:inline-flex px-3 py-1.5 rounded-lg border border-white/25 font-label text-xs font-semibold text-white/90 hover:bg-white/10 whitespace-nowrap"
          >
            Switch Role
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors cursor-pointer shrink-0"
          >
            {dark ? (
              <Sun className="h-4 w-4" aria-hidden />
            ) : (
              <Moon className="h-4 w-4" aria-hidden />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
