'use client';

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { KinetiqProvider, useKinetiq } from '@/components/kinetiq-provider';
import { TopBar } from '@/components/top-bar';
import { CoachPortal } from '@/components/coach-portal';
import { ScoutPortal } from '@/components/scout-portal';
import { AthleteView } from '@/components/athlete-view';

function PortalShell() {
  const { activePortal } = useKinetiq();

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activePortal}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {activePortal === 'coach' && <CoachPortal />}
            {activePortal === 'scout' && <ScoutPortal />}
            {activePortal === 'athlete' && <AthleteView />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export function KinetiqApp() {
  return (
    <KinetiqProvider>
      <PortalShell />
    </KinetiqProvider>
  );
}
