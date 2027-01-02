/**
 * TypeScript definitions aligned strictly to docs/API_CONTRACT.md
 * and docs/DESIGN_SYSTEM.md.
 *
 * PRIVACY BOUNDARY:
 * - Private types (Coach/Athlete only): RiskZone, GaitFlag, CoachReadiness*,
 *   FormCheckResult (contains flags_json & coaching_cues).
 * - Public types (External Scouts via /api/scout/**): ScoutAthleteSummary,
 *   ScoutPassportPublic, ScoutShortlistItem, VerifiedAchievement, PublicClip.
 *   Never add acwr, risk_zone, readiness_score, flags_json, or coaching_cues
 *   to any Scout* type.
 */

export type UserRole = 'athlete' | 'coach' | 'scout';

export type AchievementStatus =
  | 'self_reported'
  | 'coach_verified'
  | 'organizer_verified';

export type FormCheckTrustTag = 'self_submitted' | 'coach_witnessed';

export type MovementType = 'sprint_start' | 'running_gait';

export type VisibilitySetting = 'private' | 'coach_only' | 'scouts';

export type RiskZone = 'green' | 'amber' | 'red';

export type FlagSeverity = 'low' | 'moderate' | 'high';

/* ------------------------------------------------------------------ */
/* Auth (/api/auth)                                                   */
/* ------------------------------------------------------------------ */

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  university: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: AuthUser;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  university: string;
}

/* ------------------------------------------------------------------ */
/* Form Checks (/api/form-checks) — Athlete & Coach                   */
/* ------------------------------------------------------------------ */

export interface GaitFlag {
  code: string;
  label: string;
  severity: FlagSeverity;
  age_days?: number;
  decay_weight?: number;
  measured_deg?: number;
  threshold_deg?: number;
  detail?: string;
}

export interface FormCheckResult {
  id: string;
  athlete_id?: string;
  movement_type: MovementType;
  raw_video_url: string;
  overlay_video_url: string;
  form_score: number;
  confidence: number;
  angles_json: Record<string, number>;
  flags_json: GaitFlag[];
  coaching_cues: string[];
  quality_warning?: string | null;
  trust_tag: FormCheckTrustTag;
  is_outdated: boolean;
  created_at: string;
}

/* ------------------------------------------------------------------ */
/* Squad Sessions (/api/sessions) — Coach                             */
/* ------------------------------------------------------------------ */

export interface SquadSessionCreate {
  date: string;
  title: string;
  distance_m: number;
  intensity_pct: number;
  attendee_ids: string[];
}

export interface SquadSession {
  id: string;
  date: string;
  title: string;
  distance_m: number;
  intensity_pct: number;
  attendee_ids: string[];
  confirmed_attendance_count: number;
  created_at?: string;
}

/* ------------------------------------------------------------------ */
/* Readiness Dashboard (/api/readiness) — Coach ONLY                  */
/* ------------------------------------------------------------------ */

export interface CoachReadinessAthlete {
  athlete_id: string;
  name: string;
  university?: string;
  events: string[];
  acute_load_7d: number;
  chronic_weekly_avg_28d: number;
  acwr: number;
  risk_zone: RiskZone;
  readiness_score: number;
  active_gait_flags: GaitFlag[];
  risk_reasons: string[];
}

export interface CoachReadinessTeamResponse {
  generated_at: string;
  athletes: CoachReadinessAthlete[];
}

export interface LoadDataPoint {
  date: string;
  daily_load: number;
  acute_load_7d: number;
  chronic_weekly_avg_28d: number;
  acwr: number;
}

export interface CoachReadinessAthleteDetail {
  athlete_id: string;
  name: string;
  university?: string;
  events: string[];
  acwr: number;
  risk_zone: RiskZone;
  readiness_score: number;
  risk_reasons: string[];
  active_gait_flags: GaitFlag[];
  load_history_28d: LoadDataPoint[];
  form_checks: FormCheckResult[];
}

/* ------------------------------------------------------------------ */
/* Passport Verification Queue (/api/passport) — Coach                */
/* ------------------------------------------------------------------ */

export interface VerificationQueueAchievement {
  id: string;
  athlete_id: string;
  athlete_name: string;
  event: string;
  result_value: string;
  meet_name: string;
  proof_url: string;
  proof_mime_type?: string;
  status: AchievementStatus;
  submitted_at?: string;
}

export interface VerificationQueueClip {
  id: string;
  athlete_id: string;
  athlete_name: string;
  movement_type: MovementType;
  overlay_video_url: string;
  trust_tag: FormCheckTrustTag;
  created_at: string;
}

export interface VerificationQueueResponse {
  achievements: VerificationQueueAchievement[];
  clips: VerificationQueueClip[];
}

export interface VerifyAchievementRequest {
  approve: boolean;
}

/* ------------------------------------------------------------------ */
/* Scout Portal (/api/scout/**) — PUBLIC VERIFIED DATA ONLY           */
/* ------------------------------------------------------------------ */

export interface FormTrendPoint {
  date: string;
  movement_type: MovementType;
  form_score: number;
  trust_tag: FormCheckTrustTag;
}

export interface VerifiedAchievement {
  id: string;
  event: string;
  result_value: string;
  meet_name: string;
  proof_url: string;
  status: AchievementStatus;
}

export interface PublicClip {
  id: string;
  movement_type: MovementType;
  overlay_video_url: string;
  trust_tag: FormCheckTrustTag;
  created_at: string;
}

export interface ScoutAthleteSummary {
  athlete_id: string;
  name: string;
  university: string;
  events: string[];
  best_event: string;
  best_result: string;
  highest_verification_status: AchievementStatus;
  latest_form_score: number;
  confirmed_sessions_last_30d: number;
}

export interface ScoutPassportPublic {
  athlete_id: string;
  name: string;
  university: string;
  events: string[];
  confirmed_sessions_last_30d: number;
  latest_form_score: number;
  form_trend: FormTrendPoint[];
  verified_achievements: VerifiedAchievement[];
  public_clips: PublicClip[];
  ai_summary: string;
}

export interface ScoutDiscoverParams {
  event?: string;
  university?: string;
  verified_only?: boolean;
}

export interface ScoutShortlistCreate {
  athlete_id: string;
  note?: string;
}

export interface ScoutShortlistItem {
  id: string;
  athlete_id: string;
  name: string;
  university: string;
  events: string[];
  best_event: string;
  best_result: string;
  highest_verification_status: AchievementStatus;
  latest_form_score: number;
  note: string;
  saved_at: string;
}
