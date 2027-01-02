'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AthleteProfile,
  CoachTabId,
  GaitClipState,
  INITIAL_ATHLETES,
  INITIAL_SESSIONS,
  INITIAL_VERIFICATIONS,
  IntensityLevel,
  LoggedSession,
  PersonalBest,
  PortalId,
  ScoutTabId,
  VerificationRequest,
  VisibilityMode,
  deriveRiskLevel,
  parseTimeToSeconds,
} from '@/lib/kinetiq-data';

const STORAGE_KEY = 'kinetiq_state_v1';

interface PersistedSlice {
  athletes: AthleteProfile[];
  verifications: VerificationRequest[];
  sessions: LoggedSession[];
  shortlistIds: string[];
  contactRequestedIds: string[];
}

interface KinetiqContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  activePortal: PortalId;
  setActivePortal: (portal: PortalId) => void;
  coachTab: CoachTabId;
  setCoachTab: (tab: CoachTabId) => void;
  selectedDrilldownId: string;
  openDrilldown: (athleteId: string) => void;
  scoutTab: ScoutTabId;
  setScoutTab: (tab: ScoutTabId) => void;
  selectedPassportId: string;
  openPassport: (athleteId: string) => void;
  athletes: AthleteProfile[];
  verifications: VerificationRequest[];
  pendingVerificationCount: number;
  handleVerificationDecision: (requestId: string, approved: boolean) => void;
  sessions: LoggedSession[];
  logSession: (params: {
    eventGroup: string;
    prescription: string;
    intensity: IntensityLevel;
    attendeeIds: string[];
  }) => void;
  shortlistIds: string[];
  toggleShortlist: (athleteId: string) => void;
  contactRequestedIds: string[];
  requestCoachContact: (athleteId: string) => void;
  updateAthleteVisibility: (athleteId: string, visibility: VisibilityMode) => void;
  submitPersonalBest: (params: {
    athleteId: string;
    event: string;
    time: string;
    meet: string;
    proofLabel: string;
  }) => void;
  gaitClip: GaitClipState;
  uploadGaitClip: (file: File) => void;
  resetGaitClipPreview: () => void;
  hydrated: boolean;
}

const KinetiqContext = createContext<KinetiqContextValue | null>(null);

const DEFAULT_GAIT_CLIP: GaitClipState = {
  fileName: null,
  previewUrl: null,
  isVideo: false,
  uploadedAtLabel: '10d left',
  confidence: 94,
  freshnessDaysLeft: 10,
  witnessStatus: 'Coach-Witnessed',
};

export function KinetiqProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [activePortal, setActivePortal] = useState<PortalId>('coach');
  const [coachTab, setCoachTab] = useState<CoachTabId>('readiness');
  const [selectedDrilldownId, setSelectedDrilldownId] =
    useState<string>('nethmi-silva');
  const [scoutTab, setScoutTab] = useState<ScoutTabId>('discover');
  const [selectedPassportId, setSelectedPassportId] =
    useState<string>('kavinda-perera');

  const [athletes, setAthletes] = useState<AthleteProfile[]>(INITIAL_ATHLETES);
  const [verifications, setVerifications] = useState<VerificationRequest[]>(
    INITIAL_VERIFICATIONS
  );
  const [sessions, setSessions] = useState<LoggedSession[]>(INITIAL_SESSIONS);
  const [shortlistIds, setShortlistIds] = useState<string[]>(['kavinda-perera']);
  const [contactRequestedIds, setContactRequestedIds] = useState<string[]>([]);
  const [gaitClip, setGaitClip] = useState<GaitClipState>(DEFAULT_GAIT_CLIP);

  // Hydrate persisted state and theme on client mount
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const savedTheme = localStorage.getItem('kinetiq_theme');
        if (savedTheme === 'dark') {
          setTheme('dark');
          document.documentElement.classList.add('dark');
        } else {
          setTheme('light');
          document.documentElement.classList.remove('dark');
        }

        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedSlice>;
          if (Array.isArray(parsed.athletes) && parsed.athletes.length > 0) {
            setAthletes(parsed.athletes);
          }
          if (Array.isArray(parsed.verifications)) {
            setVerifications(parsed.verifications);
          }
          if (Array.isArray(parsed.sessions)) {
            setSessions(parsed.sessions);
          }
          if (Array.isArray(parsed.shortlistIds)) {
            setShortlistIds(parsed.shortlistIds);
          }
          if (Array.isArray(parsed.contactRequestedIds)) {
            setContactRequestedIds(parsed.contactRequestedIds);
          }
        }
      } catch {
        // Ignore storage access errors
      } finally {
        setHydrated(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist changes to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      const slice: PersistedSlice = {
        athletes,
        verifications,
        sessions,
        shortlistIds,
        contactRequestedIds,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(slice));
    } catch {
      // Ignore quota errors
    }
  }, [athletes, verifications, sessions, shortlistIds, contactRequestedIds, hydrated]);

  // Revoke object URL on unmount or replacement
  useEffect(() => {
    const url = gaitClip.previewUrl;
    return () => {
      if (url && url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
      }
    };
  }, [gaitClip.previewUrl]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      if (next === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      try {
        localStorage.setItem('kinetiq_theme', next);
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const openDrilldown = (athleteId: string) => {
    setSelectedDrilldownId(athleteId);
    setCoachTab('drilldown');
  };

  const openPassport = (athleteId: string) => {
    setSelectedPassportId(athleteId);
    setScoutTab('passport');
  };

  const pendingVerificationCount = verifications.filter(
    (v) => v.status === 'pending'
  ).length;

  const handleVerificationDecision = (requestId: string, approved: boolean) => {
    const target = verifications.find((v) => v.id === requestId);
    if (!target) return;

    setVerifications((prev) =>
      prev.map((item) =>
        item.id === requestId
          ? {
              ...item,
              status: approved ? 'approved' : 'rejected',
              tier: approved ? 'Coach-Verified' : item.tier,
            }
          : item
      )
    );

    if (approved) {
      setAthletes((prev) =>
        prev.map((athlete) => {
          if (athlete.id !== target.athleteId) return athlete;
          const updatedPBs = athlete.personalBests.map((pb) =>
            pb.id === target.pbId ? { ...pb, tier: 'Coach-Verified' as const } : pb
          );
          const nextTier =
            athlete.verificationTier === 'Organizer-Verified'
              ? 'Organizer-Verified'
              : 'Coach-Verified';
          return {
            ...athlete,
            verificationTier: nextTier,
            personalBests: updatedPBs,
          };
        })
      );
    }
  };

  const logSession = ({
    eventGroup,
    prescription,
    intensity,
    attendeeIds,
  }: {
    eventGroup: string;
    prescription: string;
    intensity: IntensityLevel;
    attendeeIds: string[];
  }) => {
    const loadDelta =
      intensity === 'Max 95%+' ? 0.08 : intensity === 'High 90%' ? 0.04 : 0.01;

    const newSession: LoggedSession = {
      id: `session-${Date.now()}`,
      dateLabel: 'Today · Logged',
      eventGroup,
      prescription: prescription.trim() || 'Sprint Track Session',
      intensity,
      attendeeIds,
      attendeeCount: attendeeIds.length,
    };

    setSessions((prev) => [newSession, ...prev]);

    setAthletes((prev) =>
      prev.map((athlete) => {
        if (!attendeeIds.includes(athlete.id)) return athlete;
        const nextAcwr = Number(
          Math.min(1.68, athlete.acwr + loadDelta).toFixed(2)
        );
        const nextWeekly: [number, number, number, number] = [
          athlete.acwrWeekly[1],
          athlete.acwrWeekly[2],
          athlete.acwrWeekly[3],
          nextAcwr,
        ];
        const nextRisk = deriveRiskLevel(nextAcwr);
        const nextAttendance = Math.min(99, athlete.attendancePct + 1);
        return {
          ...athlete,
          acwr: nextAcwr,
          acwrWeekly: nextWeekly,
          riskLevel: nextRisk,
          attendancePct: nextAttendance,
        };
      })
    );
  };

  const toggleShortlist = (athleteId: string) => {
    setShortlistIds((prev) =>
      prev.includes(athleteId)
        ? prev.filter((id) => id !== athleteId)
        : [...prev, athleteId]
    );
  };

  const requestCoachContact = (athleteId: string) => {
    setContactRequestedIds((prev) =>
      prev.includes(athleteId) ? prev : [...prev, athleteId]
    );
  };

  const updateAthleteVisibility = (
    athleteId: string,
    visibility: VisibilityMode
  ) => {
    setAthletes((prev) =>
      prev.map((athlete) =>
        athlete.id === athleteId ? { ...athlete, visibility } : athlete
      )
    );
  };

  const submitPersonalBest = ({
    athleteId,
    event,
    time,
    meet,
    proofLabel,
  }: {
    athleteId: string;
    event: string;
    time: string;
    meet: string;
    proofLabel: string;
  }) => {
    const cleanEvent = event.trim() || '100m';
    const cleanTime = time.trim() || '11.09s';
    const cleanMeet = meet.trim() || 'Scorecard Attached';
    const pbId = `pb-${Date.now()}`;

    const athlete = athletes.find((a) => a.id === athleteId);
    if (!athlete) return;

    const newPB: PersonalBest = {
      id: pbId,
      event: cleanEvent,
      time: cleanTime,
      meet: cleanMeet,
      tier: 'Self-Reported',
      proofLabel: proofLabel || 'Scorecard PDF',
    };

    setAthletes((prev) =>
      prev.map((a) => {
        if (a.id !== athleteId) return a;
        const isPrimaryEvent =
          cleanEvent.toLowerCase() === a.primaryPbEvent.toLowerCase();
        const candidateSec = parseTimeToSeconds(cleanTime);
        const updatePrimary = isPrimaryEvent && candidateSec < a.primaryPbSeconds;
        return {
          ...a,
          personalBests: [newPB, ...a.personalBests],
          primaryPbTime: updatePrimary ? cleanTime : a.primaryPbTime,
          primaryPbSeconds: updatePrimary ? candidateSec : a.primaryPbSeconds,
        };
      })
    );

    const newRequest: VerificationRequest = {
      id: `verify-${Date.now()}`,
      athleteId,
      athleteName: athlete.name,
      pbId,
      event: cleanEvent,
      time: cleanTime,
      meet: cleanMeet,
      proofType: proofLabel || 'Scorecard PDF',
      status: 'pending',
      tier: 'Self-Reported',
    };

    setVerifications((prev) => [newRequest, ...prev]);
  };

  const uploadGaitClip = (file: File) => {
    const isVideo = file.type.startsWith('video/');
    const url = URL.createObjectURL(file);
    setGaitClip({
      fileName: file.name,
      previewUrl: url,
      isVideo,
      uploadedAtLabel: 'Just uploaded',
      confidence: 95,
      freshnessDaysLeft: 14,
      witnessStatus: 'Self-Captured',
    });
    setAthletes((prev) =>
      prev.map((a) =>
        a.id === 'kavinda-perera'
          ? {
              ...a,
              freshnessDaysLeft: 14,
              confidence: 95,
              witnessStatus: 'Self-Captured',
            }
          : a
      )
    );
  };

  const resetGaitClipPreview = () => {
    setGaitClip(DEFAULT_GAIT_CLIP);
    setAthletes((prev) =>
      prev.map((a) =>
        a.id === 'kavinda-perera'
          ? {
              ...a,
              freshnessDaysLeft: 10,
              confidence: 94,
              witnessStatus: 'Coach-Witnessed',
            }
          : a
      )
    );
  };

  return (
    <KinetiqContext.Provider
      value={{
        theme,
        toggleTheme,
        activePortal,
        setActivePortal,
        coachTab,
        setCoachTab,
        selectedDrilldownId,
        openDrilldown,
        scoutTab,
        setScoutTab,
        selectedPassportId,
        openPassport,
        athletes,
        verifications,
        pendingVerificationCount,
        handleVerificationDecision,
        sessions,
        logSession,
        shortlistIds,
        toggleShortlist,
        contactRequestedIds,
        requestCoachContact,
        updateAthleteVisibility,
        submitPersonalBest,
        gaitClip,
        uploadGaitClip,
        resetGaitClipPreview,
        hydrated,
      }}
    >
      {children}
    </KinetiqContext.Provider>
  );
}

export function useKinetiq() {
  const ctx = useContext(KinetiqContext);
  if (!ctx) {
    throw new Error('useKinetiq must be used inside KinetiqProvider');
  }
  return ctx;
}
