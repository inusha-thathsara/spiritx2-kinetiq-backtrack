export type PortalId = 'coach' | 'scout' | 'athlete';
export type CoachTabId = 'readiness' | 'sessions' | 'drilldown';
export type ScoutTabId = 'discover' | 'passport';
export type RiskLevel = 'High Risk' | 'Caution' | 'Optimal';
export type VerificationTier =
  | 'Organizer-Verified'
  | 'Coach-Verified'
  | 'Self-Reported';
export type VisibilityMode = 'Private' | 'Coach-Only' | 'Verified Scouts';
export type IntensityLevel = 'Moderate' | 'High 90%' | 'Max 95%+';

export interface PersonalBest {
  id: string;
  event: string;
  time: string;
  meet: string;
  tier: VerificationTier;
  proofLabel: string;
}

export interface GaitMetrics {
  trunkLean: string;
  footStrikeExtension: string;
  kneeDriveAngle: string;
  stepCadence: string;
}

export interface AthleteProfile {
  id: string;
  name: string;
  shortName: string;
  initials: string;
  avatar?: string;
  university: string;
  universityCode: string;
  eventGroup: '100m' | '400m' | '800m' | '100mH';
  eventsLabel: string;
  ageGroup: 'U23' | 'U20';
  squadMember: boolean;
  attendancePct: number;
  acwr: number;
  acwrWeekly: [number, number, number, number];
  riskLevel: RiskLevel;
  riskSummary: string;
  formScore: number;
  formHistory: string;
  formTrend: [number, number, number, number];
  confidence: number;
  freshnessDaysLeft: number;
  witnessStatus: 'Coach-Witnessed' | 'Self-Captured';
  coachingCue: string;
  scoutingSummary: string;
  primaryPbEvent: string;
  primaryPbTime: string;
  primaryPbSeconds: number;
  verificationTier: VerificationTier;
  personalBests: PersonalBest[];
  gaitMetrics: GaitMetrics;
  visibility: VisibilityMode;
}

export interface VerificationRequest {
  id: string;
  athleteId: string;
  athleteName: string;
  pbId: string;
  event: string;
  time: string;
  meet: string;
  proofType: string;
  status: 'pending' | 'approved' | 'rejected';
  tier: VerificationTier;
}

export interface LoggedSession {
  id: string;
  dateLabel: string;
  eventGroup: string;
  prescription: string;
  intensity: IntensityLevel;
  attendeeIds: string[];
  attendeeCount: number;
}

export interface GaitClipState {
  fileName: string | null;
  previewUrl: string | null;
  isVideo: boolean;
  uploadedAtLabel: string;
  confidence: number;
  freshnessDaysLeft: number;
  witnessStatus: 'Coach-Witnessed' | 'Self-Captured';
}

export const INITIAL_ATHLETES: AthleteProfile[] = [
  {
    id: 'nethmi-silva',
    name: 'Nethmi Silva',
    shortName: 'Nethmi S.',
    initials: 'NS',
    avatar: '/images/athlete_nethmi.jpg',
    university: 'University of Moratuwa',
    universityCode: 'UoM',
    eventGroup: '400m',
    eventsLabel: '400m',
    ageGroup: 'U23',
    squadMember: true,
    attendancePct: 92,
    acwr: 1.48,
    acwrWeekly: [0.94, 1.06, 1.21, 1.48],
    riskLevel: 'High Risk',
    riskSummary: '+35% weekly sprint spike + overstriding flag (+12°)',
    formScore: 78,
    formHistory: '86 → 84 → 78',
    formTrend: [86, 85, 84, 78],
    confidence: 92,
    freshnessDaysLeft: 4,
    witnessStatus: 'Coach-Witnessed',
    coachingCue:
      'Overstriding at foot strike (+12° beyond optimal) paired with a +35% sprint spike. Cue quicker midfoot pull under hips and trim Thursday repeat volume by 25%.',
    scoutingSummary:
      'Resilient U23 400m specialist with 92% coach-confirmed squad attendance and strong final-100m speed endurance across SLUG qualifying rounds.',
    primaryPbEvent: '400m',
    primaryPbTime: '54.92s',
    primaryPbSeconds: 54.92,
    verificationTier: 'Coach-Verified',
    personalBests: [
      {
        id: 'pb-ns-1',
        event: '400m',
        time: '54.92s',
        meet: 'SLUG Trials',
        tier: 'Coach-Verified',
        proofLabel: 'Timing Sheet PDF',
      },
    ],
    gaitMetrics: {
      trunkLean: '10.4°',
      footStrikeExtension: '+12.0°',
      kneeDriveAngle: '71°',
      stepCadence: '4.08 /s',
    },
    visibility: 'Coach-Only',
  },
  {
    id: 'kavinda-perera',
    name: 'Kavinda Perera',
    shortName: 'Kavinda P.',
    initials: 'KP',
    avatar: '/images/athlete_kavinda.jpg',
    university: 'University of Moratuwa',
    universityCode: 'UoM',
    eventGroup: '100m',
    eventsLabel: '100m / 200m',
    ageGroup: 'U23',
    squadMember: true,
    attendancePct: 90,
    acwr: 1.28,
    acwrWeekly: [0.96, 1.04, 1.15, 1.28],
    riskLevel: 'Caution',
    riskSummary: '+18% accel volume + early upright rise at 15m',
    formScore: 88,
    formHistory: '79 → 83 → 88',
    formTrend: [79, 81, 85, 88],
    confidence: 94,
    freshnessDaysLeft: 10,
    witnessStatus: 'Coach-Witnessed',
    coachingCue:
      'Drive-phase shin angle holds cleanly through 10m before rising upright early at 15m (+6° foot-strike extension). Add 3 × 20m sled pushes and keep total sprint volume flat next week.',
    scoutingSummary:
      'Consistent U23 short sprinter with 90% coach-confirmed squad attendance and +9 Form Check improvement across 12 weeks. Strong drive-phase shin angle on Coach-Witnessed clips.',
    primaryPbEvent: '100m',
    primaryPbTime: '11.18s',
    primaryPbSeconds: 11.18,
    verificationTier: 'Coach-Verified',
    personalBests: [
      {
        id: 'pb-kp-1',
        event: '100m',
        time: '11.18s',
        meet: 'Inter-Uni Trials',
        tier: 'Coach-Verified',
        proofLabel: 'Scorecard PDF',
      },
      {
        id: 'pb-kp-2',
        event: '200m',
        time: '22.64s',
        meet: 'SLUG Championships',
        tier: 'Organizer-Verified',
        proofLabel: 'Official Results Link',
      },
    ],
    gaitMetrics: {
      trunkLean: '8.2°',
      footStrikeExtension: '+6.0°',
      kneeDriveAngle: '76°',
      stepCadence: '4.42 /s',
    },
    visibility: 'Verified Scouts',
  },
  {
    id: 'dinithi-jayawardena',
    name: 'Dinithi Jayawardena',
    shortName: 'Dinithi J.',
    initials: 'DJ',
    university: 'University of Colombo',
    universityCode: 'UoC',
    eventGroup: '100mH',
    eventsLabel: '100mH',
    ageGroup: 'U23',
    squadMember: true,
    attendancePct: 95,
    acwr: 1.04,
    acwrWeekly: [0.98, 1.02, 1.01, 1.04],
    riskLevel: 'Optimal',
    riskSummary: 'Steady chronic load · Balanced hurdle clearance (91/100)',
    formScore: 91,
    formHistory: '88 → 90 → 91',
    formTrend: [87, 89, 90, 91],
    confidence: 96,
    freshnessDaysLeft: 12,
    witnessStatus: 'Coach-Witnessed',
    coachingCue:
      'Lead-leg snap and trail-leg recovery remain symmetrical across hurdles 1–6. Maintain current three-step rhythm workload heading into SLUG heats.',
    scoutingSummary:
      'Technical U23 sprint hurdler posting 95% coach-confirmed session consistency and clean bilateral clearance symmetry on recent Coach-Witnessed video checks.',
    primaryPbEvent: '100mH',
    primaryPbTime: '14.12s',
    primaryPbSeconds: 14.12,
    verificationTier: 'Coach-Verified',
    personalBests: [
      {
        id: 'pb-dj-1',
        event: '100mH',
        time: '14.12s',
        meet: 'Inter-Uni Championships',
        tier: 'Coach-Verified',
        proofLabel: 'Scorecard PDF',
      },
      {
        id: 'pb-dj-2',
        event: '100m',
        time: '12.48s',
        meet: 'Western Province Open',
        tier: 'Organizer-Verified',
        proofLabel: 'Official Results Link',
      },
    ],
    gaitMetrics: {
      trunkLean: '9.1°',
      footStrikeExtension: '+2.4°',
      kneeDriveAngle: '81°',
      stepCadence: '4.35 /s',
    },
    visibility: 'Verified Scouts',
  },
  {
    id: 'ishara-wijesinghe',
    name: 'Ishara Wijesinghe',
    shortName: 'Ishara W.',
    initials: 'IW',
    university: 'University of Sri Jayewardenepura',
    universityCode: 'USJP',
    eventGroup: '400m',
    eventsLabel: '400m',
    ageGroup: 'U23',
    squadMember: false,
    attendancePct: 93,
    acwr: 1.09,
    acwrWeekly: [0.95, 1.02, 1.06, 1.09],
    riskLevel: 'Optimal',
    riskSummary: 'Even chronic progression · Clean back-straight mechanics',
    formScore: 92,
    formHistory: '89 → 91 → 92',
    formTrend: [88, 89, 91, 92],
    confidence: 95,
    freshnessDaysLeft: 11,
    witnessStatus: 'Coach-Witnessed',
    coachingCue:
      'Economical pelvic alignment and relaxed shoulder carriage through the 250m bend. Ready for race-pace split sharpening.',
    scoutingSummary:
      'Organizer-verified U23 quarter-miler holding sub-50s speed with minimal stride-length drop in the final 80m. Ideal relay anchor prospect for SLUG 2026.',
    primaryPbEvent: '400m',
    primaryPbTime: '49.84s',
    primaryPbSeconds: 49.84,
    verificationTier: 'Organizer-Verified',
    personalBests: [
      {
        id: 'pb-iw-1',
        event: '400m',
        time: '49.84s',
        meet: 'SLUG Championships',
        tier: 'Organizer-Verified',
        proofLabel: 'Official Results Link',
      },
      {
        id: 'pb-iw-2',
        event: '200m',
        time: '22.41s',
        meet: 'Inter-Uni Trials',
        tier: 'Coach-Verified',
        proofLabel: 'Scorecard PDF',
      },
    ],
    gaitMetrics: {
      trunkLean: '6.8°',
      footStrikeExtension: '+1.8°',
      kneeDriveAngle: '78°',
      stepCadence: '4.19 /s',
    },
    visibility: 'Verified Scouts',
  },
  {
    id: 'tharindu-fernando',
    name: 'Tharindu Fernando',
    shortName: 'Tharindu F.',
    initials: 'TF',
    university: 'University of Moratuwa',
    universityCode: 'UoM',
    eventGroup: '800m',
    eventsLabel: '800m / 1500m',
    ageGroup: 'U23',
    squadMember: true,
    attendancePct: 84,
    acwr: 1.12,
    acwrWeekly: [0.99, 1.05, 1.08, 1.12],
    riskLevel: 'Optimal',
    riskSummary: 'Balanced aerobic + tempo progression',
    formScore: 86,
    formHistory: '83 → 85 → 86',
    formTrend: [82, 83, 85, 86],
    confidence: 91,
    freshnessDaysLeft: 9,
    witnessStatus: 'Coach-Witnessed',
    coachingCue:
      'Upright posture holds cleanly through lap-two kick. Keep cadence steady above 3.65/s during the final 200m repeat sets.',
    scoutingSummary:
      'Middle-distance runner with consistent tempo block execution and a verified sub-1:55 800m projection entering the university outdoor season.',
    primaryPbEvent: '800m',
    primaryPbTime: '1:54.20',
    primaryPbSeconds: 114.2,
    verificationTier: 'Self-Reported',
    personalBests: [
      {
        id: 'pb-tf-1',
        event: '800m',
        time: '1:54.20',
        meet: 'Western Province Meet',
        tier: 'Self-Reported',
        proofLabel: 'Results Link',
      },
      {
        id: 'pb-tf-2',
        event: '1500m',
        time: '3:59.45',
        meet: 'Inter-Uni Trials',
        tier: 'Coach-Verified',
        proofLabel: 'Scorecard PDF',
      },
    ],
    gaitMetrics: {
      trunkLean: '5.5°',
      footStrikeExtension: '+3.1°',
      kneeDriveAngle: '68°',
      stepCadence: '3.68 /s',
    },
    visibility: 'Verified Scouts',
  },
  {
    id: 'ashan-ranasinghe',
    name: 'Ashan Ranasinghe',
    shortName: 'Ashan R.',
    initials: 'AR',
    university: 'University of Moratuwa',
    universityCode: 'UoM',
    eventGroup: '100m',
    eventsLabel: '100m',
    ageGroup: 'U23',
    squadMember: true,
    attendancePct: 88,
    acwr: 1.07,
    acwrWeekly: [0.97, 1.01, 1.04, 1.07],
    riskLevel: 'Optimal',
    riskSummary: 'Controlled sprint mechanics · Low fatigue drift',
    formScore: 84,
    formHistory: '81 → 83 → 84',
    formTrend: [80, 81, 83, 84],
    confidence: 90,
    freshnessDaysLeft: 8,
    witnessStatus: 'Coach-Witnessed',
    coachingCue:
      'Arm-swing synchronization improved over the past two weeks. Focus on sharper block exit angle during Tuesday acceleration drills.',
    scoutingSummary:
      'Dependable relay leg sprinter with improving max-velocity posture and solid training consistency.',
    primaryPbEvent: '100m',
    primaryPbTime: '11.42s',
    primaryPbSeconds: 11.42,
    verificationTier: 'Coach-Verified',
    personalBests: [
      {
        id: 'pb-ar-1',
        event: '100m',
        time: '11.42s',
        meet: 'Inter-Uni Trials',
        tier: 'Coach-Verified',
        proofLabel: 'Scorecard PDF',
      },
    ],
    gaitMetrics: {
      trunkLean: '7.9°',
      footStrikeExtension: '+4.2°',
      kneeDriveAngle: '74°',
      stepCadence: '4.28 /s',
    },
    visibility: 'Verified Scouts',
  },
];

export const INITIAL_VERIFICATIONS: VerificationRequest[] = [
  {
    id: 'verify-1',
    athleteId: 'kavinda-perera',
    athleteName: 'Kavinda Perera',
    pbId: 'pb-kp-1',
    event: '100m',
    time: '11.18s',
    meet: 'Inter-Uni Trials',
    proofType: 'Scorecard PDF',
    status: 'pending',
    tier: 'Self-Reported',
  },
  {
    id: 'verify-2',
    athleteId: 'tharindu-fernando',
    athleteName: 'Tharindu Fernando',
    pbId: 'pb-tf-1',
    event: '800m',
    time: '1:54.20',
    meet: 'Western Province Meet',
    proofType: 'Link',
    status: 'pending',
    tier: 'Self-Reported',
  },
];

export const INITIAL_SESSIONS: LoggedSession[] = [
  {
    id: 'session-init-1',
    dateLabel: 'Tue · Speed Endurance',
    eventGroup: 'Sprints (100m – 400m)',
    prescription: '4 × 200m (4 min rest)',
    intensity: 'High 90%',
    attendeeIds: [
      'kavinda-perera',
      'nethmi-silva',
      'dinithi-jayawardena',
      'ashan-ranasinghe',
    ],
    attendeeCount: 4,
  },
];

export const ATTENDANCE_ROSTER_IDS = [
  'kavinda-perera',
  'nethmi-silva',
  'dinithi-jayawardena',
  'ashan-ranasinghe',
  'tharindu-fernando',
];

export function deriveRiskLevel(acwr: number): RiskLevel {
  if (acwr >= 1.4) return 'High Risk';
  if (acwr >= 1.25) return 'Caution';
  return 'Optimal';
}

export function parseTimeToSeconds(raw: string): number {
  const cleaned = raw.trim().replace(/s$/i, '');
  if (cleaned.includes(':')) {
    const [min, sec] = cleaned.split(':').map(Number);
    if (!Number.isNaN(min) && !Number.isNaN(sec)) {
      return min * 60 + sec;
    }
  }
  const num = parseFloat(cleaned);
  return Number.isNaN(num) ? 999 : num;
}
