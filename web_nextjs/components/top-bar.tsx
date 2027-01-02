'use client';

import React from 'react';
import { Moon, Sun, TrendingUp } from 'lucide-react';
import { useKinetiq } from '@/components/kinetiq-provider';
import { PortalId } from '@/lib/kinetiq-data';

const PORTAL_LINKS: { id: PortalId; label: string }[] = [
  { id: 'coach', label: 'Coach Portal' },
  { id: 'scout', label: 'Scout Portal' },
  { id: 'athlete', label: 'Athlete View' },
];

export function TopBar() {
  const { activePortal, setActivePortal, theme, toggleTheme } = useKinetiq();

  return (
    <header className="sticky top-0 z-20 bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-b border-light-outline/25 dark:border-dark-outline">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4 sm:gap-8">
        <button
          type="button"
          onClick={() => setActivePortal('coach')}
          className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-accent-gold rounded-md cursor-pointer"
        >
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-md border-2 border-light-on-primary/90 text-light-accent-gold shrink-0">
            <TrendingUp className="w-4 h-4" strokeWidth={2.4} aria-hidden="true" />
          </span>
          <span className="flex items-baseline gap-2 whitespace-nowrap">
            <span className="font-headline text-lg font-bold tracking-tight">
              KinetiQ
            </span>
            <span className="hidden md:inline font-body text-xs text-light-on-primary/80">
              University Track Analytics
            </span>
          </span>
        </button>

        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <nav
            aria-label="Portal switcher"
            className="flex items-center bg-light-surface-container/15 rounded-full p-1 gap-1"
          >
            {PORTAL_LINKS.map((link) => {
              const isActive = activePortal === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => setActivePortal(link.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-2.5 sm:px-3.5 py-1.5 rounded-full font-label text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-light-accent-gold ${
                    isActive
                      ? 'bg-light-surface-container text-light-primary shadow-sm'
                      : 'text-light-on-primary/85 hover:text-light-on-primary hover:bg-light-surface-container/10'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container/15 text-light-on-primary hover:bg-light-surface-container/25 transition-colors duration-150 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-accent-gold"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
