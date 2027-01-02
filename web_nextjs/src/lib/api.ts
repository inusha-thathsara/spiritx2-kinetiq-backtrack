import coachReadinessMock from '../../../sample_data/mock_responses/coach_readiness_team.json';
import formCheckMock from '../../../sample_data/mock_responses/form_check_result.json';
import scoutPassportMock from '../../../sample_data/mock_responses/scout_passport_public.json';
import type {
  AuthUser,
  CoachReadinessAthlete,
  CoachReadinessAthleteDetail,
  CoachReadinessTeamResponse,
  FormCheckResult,
  LoadDataPoint,
  LoginRequest,
  LoginResponse,
  ScoutAthleteSummary,
  ScoutDiscoverParams,
  ScoutPassportPublic,
  ScoutShortlistCreate,
  ScoutShortlistItem,
  SquadSession,
  SquadSessionCreate,
  VerificationQueueResponse,
  VerifyAchievementRequest,
} from '@/lib/types';

/**
 * Strictly reads NEXT_PUBLIC_API_URL (no NEXT_PUBLIC_API_BASE_URL).
 */
const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/+$/, '');
const TOKEN_STORAGE_KEY = 'kinetiq_access_token';
const USER_STORAGE_KEY = 'kinetiq_auth_user';
const SHORTLIST_FALLBACK_KEY = 'kinetiq_scout_shortlist_v1';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export interface ApiResult<T> {
  data: T;
  source: 'live' | 'mock';
  notice?: string;
}

export function getApiUrl(): string {
  return API_URL;
}

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredSession(token: string, user: AuthUser): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage quota/privacy errors
  }
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function clearStoredSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    window.localStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
  requiresAuth = true
): Promise<T> {
  if (!API_URL) {
    throw new ApiError('NEXT_PUBLIC_API_URL is not configured', 0);
  }

  const headers = new Headers(init.headers);
  if (!(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (requiresAuth) {
    const token = getStoredToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers,
    cache: 'no-store',
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new ApiError(text || `Request failed (${res.status})`, res.status);
  }

  return (await res.json()) as T;
}

/* ------------------------------------------------------------------ */
/* Mock Fixtures (sourced from ../sample_data/mock_responses/)        */
/* ------------------------------------------------------------------ */

const MOCK_READINESS_TEAM =
  coachReadinessMock as unknown as CoachReadinessTeamResponse;

const MOCK_FORM_CHECK = formCheckMock as unknown as FormCheckResult;

const MOCK_SCOUT_PASSPORT =
  scoutPassportMock as unknown as ScoutPassportPublic;

function build28DayLoadHistory(
  athlete: CoachReadinessAthlete
): LoadDataPoint[] {
  const baseChronic = athlete.chronic_weekly_avg_28d / 7;
  const targetAcwr = athlete.acwr;
  const endDate = new Date('2026-12-27T00:00:00Z');
  const points: LoadDataPoint[] = [];

  for (let i = 27; i >= 0; i--) {
    const d = new Date(endDate);
    d.setUTCDate(endDate.getUTCDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const progress = (27 - i) / 27;
    const isRestDay = d.getUTCDay() === 0;
    const wave = isRestDay ? 0.25 : 0.9 + ((i * 7) % 5) * 0.08;
    const acwr = Number(
      Math.max(
        0.72,
        0.96 + (targetAcwr - 0.96) * Math.pow(progress, 1.45) + Math.sin(i * 0.65) * 0.04
      ).toFixed(2)
    );
    const dailyLoad = Math.round(baseChronic * wave * (0.9 + 0.25 * progress));
    const acute7d = Math.round(athlete.chronic_weekly_avg_28d * acwr);

    points.push({
      date: iso,
      daily_load: dailyLoad,
      acute_load_7d: acute7d,
      chronic_weekly_avg_28d: Math.round(athlete.chronic_weekly_avg_28d),
      acwr: i === 0 ? targetAcwr : acwr,
    });
  }

  return points;
}

const MOCK_VERIFICATION_QUEUE: VerificationQueueResponse = {
  achievements: [
    {
      id: 'ach-demo-001',
      athlete_id: 'ath-demo-001',
      athlete_name: 'Kasun Perera',
      event: '100m',
      result_value: '11.18s',
      meet_name: 'SLUG 2026 Trials',
      proof_url: '/images/track_gait_frame.jpg',
      proof_mime_type: 'image/jpeg',
      status: 'self_reported',
      submitted_at: '2026-12-26T14:20:00Z',
    },
    {
      id: 'ach-demo-003',
      athlete_id: 'ath-demo-002',
      athlete_name: 'Nethmi Silva',
      event: '400m',
      result_value: '54.92s',
      meet_name: 'Inter-University Athletics Meet',
      proof_url:
        'https://example.supabase.co/storage/v1/object/public/proofs/slug-scorecard.pdf',
      proof_mime_type: 'application/pdf',
      status: 'self_reported',
      submitted_at: '2026-12-25T10:05:00Z',
    },
  ],
  clips: [
    {
      id: MOCK_FORM_CHECK.id,
      athlete_id: 'ath-demo-001',
      athlete_name: 'Kasun Perera',
      movement_type: MOCK_FORM_CHECK.movement_type,
      overlay_video_url: MOCK_FORM_CHECK.overlay_video_url,
      trust_tag: 'self_submitted',
      created_at: MOCK_FORM_CHECK.created_at,
    },
  ],
};

const MOCK_SESSIONS: SquadSession[] = [
  {
    id: 'ses-demo-001',
    date: '2026-12-26',
    title: 'Speed Endurance — 4 × 200m (4 min rest)',
    distance_m: 800,
    intensity_pct: 90,
    attendee_ids: ['ath-demo-001', 'ath-demo-002'],
    confirmed_attendance_count: 2,
  },
  {
    id: 'ses-demo-002',
    date: '2026-12-24',
    title: 'Block Starts & Drive Phase — 6 × 30m',
    distance_m: 180,
    intensity_pct: 95,
    attendee_ids: ['ath-demo-001', 'ath-demo-002', 'ath-demo-003'],
    confirmed_attendance_count: 3,
  },
];

const MOCK_SCOUT_ATHLETES: ScoutAthleteSummary[] = [
  {
    athlete_id: MOCK_SCOUT_PASSPORT.athlete_id,
    name: MOCK_SCOUT_PASSPORT.name,
    university: MOCK_SCOUT_PASSPORT.university,
    events: MOCK_SCOUT_PASSPORT.events,
    best_event: MOCK_SCOUT_PASSPORT.verified_achievements[0]?.event ?? '100m',
    best_result:
      MOCK_SCOUT_PASSPORT.verified_achievements[0]?.result_value ?? '11.18s',
    highest_verification_status: 'organizer_verified',
    latest_form_score: MOCK_SCOUT_PASSPORT.latest_form_score,
    confirmed_sessions_last_30d: MOCK_SCOUT_PASSPORT.confirmed_sessions_last_30d,
  },
  {
    athlete_id: 'ath-demo-002',
    name: 'Nethmi Silva',
    university: 'University of Moratuwa',
    events: ['400m'],
    best_event: '400m',
    best_result: '54.92s',
    highest_verification_status: 'coach_verified',
    latest_form_score: 82,
    confirmed_sessions_last_30d: 16,
  },
  {
    athlete_id: 'ath-demo-003',
    name: 'Sahan Jayawardena',
    university: 'University of Colombo',
    events: ['800m', '1500m'],
    best_event: '800m',
    best_result: '1:54.20',
    highest_verification_status: 'organizer_verified',
    latest_form_score: 88,
    confirmed_sessions_last_30d: 18,
  },
  {
    athlete_id: 'ath-demo-004',
    name: 'Ishara Wijesinghe',
    university: 'University of Sri Jayewardenepura',
    events: ['400m', '200m'],
    best_event: '400m',
    best_result: '49.84s',
    highest_verification_status: 'organizer_verified',
    latest_form_score: 91,
    confirmed_sessions_last_30d: 17,
  },
];

function buildMockPassportById(athleteId: string): ScoutPassportPublic {
  if (athleteId === MOCK_SCOUT_PASSPORT.athlete_id) {
    return MOCK_SCOUT_PASSPORT;
  }
  const match =
    MOCK_SCOUT_ATHLETES.find((a) => a.athlete_id === athleteId) ??
    MOCK_SCOUT_ATHLETES[0];

  return {
    athlete_id: match.athlete_id,
    name: match.name,
    university: match.university,
    events: match.events,
    confirmed_sessions_last_30d: match.confirmed_sessions_last_30d,
    latest_form_score: match.latest_form_score,
    form_trend: [
      {
        date: '2026-11-15',
        movement_type: 'running_gait',
        form_score: Math.max(55, match.latest_form_score - 6),
        trust_tag: 'coach_witnessed',
      },
      {
        date: '2026-12-03',
        movement_type: 'sprint_start',
        form_score: Math.max(60, match.latest_form_score - 3),
        trust_tag: 'coach_witnessed',
      },
      {
        date: '2026-12-22',
        movement_type: 'running_gait',
        form_score: match.latest_form_score,
        trust_tag: 'coach_witnessed',
      },
    ],
    verified_achievements: [
      {
        id: `ach-${match.athlete_id}-1`,
        event: match.best_event,
        result_value: match.best_result,
        meet_name: 'SLUG 2026 Championships',
        proof_url:
          'https://example.supabase.co/storage/v1/object/public/proofs/slug-scorecard.pdf',
        status: match.highest_verification_status,
      },
    ],
    public_clips: [
      {
        id: `clip-${match.athlete_id}-1`,
        movement_type: 'running_gait',
        overlay_video_url:
          MOCK_SCOUT_PASSPORT.public_clips[0]?.overlay_video_url ?? '',
        trust_tag: 'coach_witnessed',
        created_at: '2026-12-22T08:30:00Z',
      },
    ],
    ai_summary: `Verified ${match.university} track athlete competing in ${match.events.join(
      ' and '
    )} with a verified mark of ${match.best_result} (${
      match.best_event
    }). Backed by ${
      match.confirmed_sessions_last_30d
    } coach-confirmed squad sessions over the past 30 days and steady Form Check progression.`,
  };
}

function readMockShortlist(): ScoutShortlistItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SHORTLIST_FALLBACK_KEY);
    if (raw) {
      return JSON.parse(raw) as ScoutShortlistItem[];
    }
  } catch {
    // Ignore storage errors
  }
  const first = MOCK_SCOUT_ATHLETES[0];
  return [
    {
      id: 'sl-demo-001',
      athlete_id: first.athlete_id,
      name: first.name,
      university: first.university,
      events: first.events,
      best_event: first.best_event,
      best_result: first.best_result,
      highest_verification_status: first.highest_verification_status,
      latest_form_score: first.latest_form_score,
      note: 'Strong SLUG 2026 4x100m relay prospect.',
      saved_at: '2026-12-26T12:00:00Z',
    },
  ];
}

function writeMockShortlist(items: ScoutShortlistItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SHORTLIST_FALLBACK_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
}

/* ------------------------------------------------------------------ */
/* Auth API (/api/auth)                                               */
/* ------------------------------------------------------------------ */

export async function login(
  payload: LoginRequest
): Promise<ApiResult<LoginResponse>> {
  try {
    const data = await apiFetch<LoginResponse>(
      '/api/auth/login',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      false
    );
    setStoredSession(data.access_token, data.user);
    return { data, source: 'live' };
  } catch {
    const isScout = payload.email.toLowerCase().includes('scout');
    const mockUser: AuthUser = {
      id: isScout ? 'scout-demo-001' : 'coach-demo-001',
      name: isScout ? 'External Scout (Demo)' : 'Coach Perera (Demo)',
      email: payload.email || (isScout ? 'scout@demo.lk' : 'coach@uom.lk'),
      role: isScout ? 'scout' : 'coach',
      university: isScout ? 'National Talent Pool' : 'University of Moratuwa',
    };
    const data: LoginResponse = {
      access_token: 'demo-local-token',
      token_type: 'bearer',
      user: mockUser,
    };
    setStoredSession(data.access_token, data.user);
    return {
      data,
      source: 'mock',
      notice: API_URL
        ? 'Backend unreachable — signed in with local demo session.'
        : 'NEXT_PUBLIC_API_URL not set — signed in with local demo session.',
    };
  }
}

/* ------------------------------------------------------------------ */
/* Coach Readiness & Verification APIs (/api/readiness, /api/passport)*/
/* ------------------------------------------------------------------ */

export async function fetchCoachReadinessTeam(): Promise<
  ApiResult<CoachReadinessTeamResponse>
> {
  try {
    const data = await apiFetch<CoachReadinessTeamResponse>(
      '/api/readiness/team'
    );
    return { data, source: 'live' };
  } catch {
    return {
      data: MOCK_READINESS_TEAM,
      source: 'mock',
      notice: 'Showing sample_data/mock_responses/coach_readiness_team.json',
    };
  }
}

export async function fetchCoachReadinessAthlete(
  athleteId: string
): Promise<ApiResult<CoachReadinessAthleteDetail>> {
  try {
    const data = await apiFetch<CoachReadinessAthleteDetail>(
      `/api/readiness/athlete/${encodeURIComponent(athleteId)}`
    );
    return { data, source: 'live' };
  } catch {
    const athlete =
      MOCK_READINESS_TEAM.athletes.find((a) => a.athlete_id === athleteId) ??
      MOCK_READINESS_TEAM.athletes[0];
    return {
      data: {
        athlete_id: athlete.athlete_id,
        name: athlete.name,
        university: 'University of Moratuwa',
        events: athlete.events,
        acwr: athlete.acwr,
        risk_zone: athlete.risk_zone,
        readiness_score: athlete.readiness_score,
        risk_reasons: athlete.risk_reasons,
        active_gait_flags: athlete.active_gait_flags,
        load_history_28d: build28DayLoadHistory(athlete),
        form_checks: [
          {
            ...MOCK_FORM_CHECK,
            athlete_id: athlete.athlete_id,
            is_outdated: athlete.athlete_id === 'ath-demo-002',
          },
        ],
      },
      source: 'mock',
      notice:
        'Showing mock 28-day load curve & sample_data/mock_responses/form_check_result.json',
    };
  }
}

export async function fetchVerificationQueue(): Promise<
  ApiResult<VerificationQueueResponse>
> {
  try {
    const data = await apiFetch<VerificationQueueResponse>(
      '/api/passport/verification-queue'
    );
    return { data, source: 'live' };
  } catch {
    return {
      data: MOCK_VERIFICATION_QUEUE,
      source: 'mock',
      notice: 'Using local demo verification queue.',
    };
  }
}

export async function verifyAchievement(
  achievementId: string,
  payload: VerifyAchievementRequest
): Promise<ApiResult<{ id: string; status: string }>> {
  try {
    const data = await apiFetch<{ id: string; status: string }>(
      `/api/passport/achievements/${encodeURIComponent(achievementId)}/verify`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
    return { data, source: 'live' };
  } catch {
    return {
      data: {
        id: achievementId,
        status: payload.approve ? 'coach_verified' : 'self_reported',
      },
      source: 'mock',
      notice: 'Updated locally (backend unavailable).',
    };
  }
}

export async function fetchSquadSessions(): Promise<ApiResult<SquadSession[]>> {
  try {
    const data = await apiFetch<SquadSession[]>('/api/sessions');
    return { data, source: 'live' };
  } catch {
    return {
      data: MOCK_SESSIONS,
      source: 'mock',
      notice: 'Showing local demo squad sessions.',
    };
  }
}

export async function createSquadSession(
  payload: SquadSessionCreate
): Promise<ApiResult<SquadSession>> {
  try {
    const data = await apiFetch<SquadSession>('/api/sessions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return { data, source: 'live' };
  } catch {
    return {
      data: {
        id: `ses-local-${Date.now()}`,
        ...payload,
        confirmed_attendance_count: payload.attendee_ids.length,
        created_at: new Date().toISOString(),
      },
      source: 'mock',
      notice: 'Saved locally (backend unavailable).',
    };
  }
}

export async function fetchCoachFormChecks(
  athleteId: string
): Promise<ApiResult<FormCheckResult[]>> {
  try {
    const data = await apiFetch<FormCheckResult[]>(
      `/api/form-checks/athlete/${encodeURIComponent(athleteId)}`
    );
    return { data, source: 'live' };
  } catch {
    return {
      data: [{ ...MOCK_FORM_CHECK, athlete_id: athleteId }],
      source: 'mock',
      notice: 'Showing sample_data/mock_responses/form_check_result.json',
    };
  }
}

/* ------------------------------------------------------------------ */
/* Scout Portal APIs (/api/scout/**) — PUBLIC VERIFIED DATA ONLY      */
/* ------------------------------------------------------------------ */

export async function fetchScoutAthletes(
  params: ScoutDiscoverParams = {}
): Promise<ApiResult<ScoutAthleteSummary[]>> {
  const qs = new URLSearchParams();
  if (params.event && params.event !== 'all') qs.set('event', params.event);
  if (params.university && params.university !== 'all') {
    qs.set('university', params.university);
  }
  if (typeof params.verified_only === 'boolean') {
    qs.set('verified_only', String(params.verified_only));
  }
  const suffix = qs.toString() ? `?${qs.toString()}` : '';

  try {
    const data = await apiFetch<ScoutAthleteSummary[]>(
      `/api/scout/athletes${suffix}`,
      {},
      false
    );
    return { data, source: 'live' };
  } catch {
    const filtered = MOCK_SCOUT_ATHLETES.filter((a) => {
      if (
        params.event &&
        params.event !== 'all' &&
        !a.events.includes(params.event)
      ) {
        return false;
      }
      if (
        params.university &&
        params.university !== 'all' &&
        a.university !== params.university
      ) {
        return false;
      }
      if (
        params.verified_only &&
        a.highest_verification_status === 'self_reported'
      ) {
        return false;
      }
      return true;
    });
    return {
      data: filtered,
      source: 'mock',
      notice:
        'Showing public mock athletes derived from sample_data/mock_responses/scout_passport_public.json',
    };
  }
}

export async function fetchScoutAthletePassport(
  athleteId: string
): Promise<ApiResult<ScoutPassportPublic>> {
  try {
    const data = await apiFetch<ScoutPassportPublic>(
      `/api/scout/athletes/${encodeURIComponent(athleteId)}`,
      {},
      false
    );
    return { data, source: 'live' };
  } catch {
    return {
      data: buildMockPassportById(athleteId),
      source: 'mock',
      notice: 'Showing sample_data/mock_responses/scout_passport_public.json',
    };
  }
}

export async function fetchScoutShortlist(): Promise<
  ApiResult<ScoutShortlistItem[]>
> {
  try {
    const data = await apiFetch<ScoutShortlistItem[]>('/api/scout/shortlist');
    return { data, source: 'live' };
  } catch {
    return {
      data: readMockShortlist(),
      source: 'mock',
      notice: 'Showing local browser shortlist (backend unavailable).',
    };
  }
}

export async function addScoutShortlist(
  payload: ScoutShortlistCreate
): Promise<ApiResult<ScoutShortlistItem>> {
  try {
    const data = await apiFetch<ScoutShortlistItem>('/api/scout/shortlist', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return { data, source: 'live' };
  } catch {
    const existing = readMockShortlist();
    const already = existing.find((item) => item.athlete_id === payload.athlete_id);
    if (already) {
      return {
        data: already,
        source: 'mock',
        notice: 'Already in local shortlist.',
      };
    }
    const athlete =
      MOCK_SCOUT_ATHLETES.find((a) => a.athlete_id === payload.athlete_id) ??
      MOCK_SCOUT_ATHLETES[0];
    const item: ScoutShortlistItem = {
      id: `sl-local-${Date.now()}`,
      athlete_id: athlete.athlete_id,
      name: athlete.name,
      university: athlete.university,
      events: athlete.events,
      best_event: athlete.best_event,
      best_result: athlete.best_result,
      highest_verification_status: athlete.highest_verification_status,
      latest_form_score: athlete.latest_form_score,
      note: payload.note ?? '',
      saved_at: new Date().toISOString(),
    };
    writeMockShortlist([item, ...existing]);
    return {
      data: item,
      source: 'mock',
      notice: 'Saved to local browser shortlist (backend unavailable).',
    };
  }
}

export function removeLocalScoutShortlist(athleteId: string): ScoutShortlistItem[] {
  const next = readMockShortlist().filter((i) => i.athlete_id !== athleteId);
  writeMockShortlist(next);
  return next;
}
