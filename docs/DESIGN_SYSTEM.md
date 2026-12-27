# KinetiQ — Shared Design System & Terminology Guide

All clients (`mobile_flutter/` and `web_nextjs/`) and AI-generated outputs (`llm_service.py`) **must** use the same colors, labels, and terminology so KinetiQ feels like one unified product.

---

## 1. Color Palette

| Token | Hex | Flutter (`Color`) | Tailwind / Usage |
|---|---|---|---|
| **Primary Navy** | `#153643` | `Color(0xFF153643)` | Headers, primary buttons, dark cards, navigation |
| **Accent Teal** | `#0E7C8B` | `Color(0xFF0E7C8B)` | Active tabs, links, CTAs, AI/Form Check highlights |
| **Soft Teal Surface** | `#F1F9FA` | `Color(0xFFF1F9FA)` | Highlighted info cards, secondary backgrounds |
| **Page Background** | `#FAFCFD` | `Color(0xFFFAFCFD)` | App scaffold / page backdrop |
| **Border Gray** | `#C5D9DF` | `Color(0xFFC5D9DF)` | Card borders, dividers |
| **Body Text** | `#132E38` | `Color(0xFF132E38)` | Primary headings & readable body copy |
| **Muted Text** | `#4D6670` | `Color(0xFF4D6670)` | Secondary captions, timestamps, helper text |
| **Gold (Verified / Public)** | `#D4A72C` | `Color(0xFFD4A72C)` | `Organizer-Verified` badges, Scout public indicators |

---

## 2. Semantic Status Colors

### Risk Zones *(Private: Athlete & Coach ONLY — never shown to Scouts)*
| `risk_zone` API value | UI Label | Background | Text / Border |
|---|---|---|---|
| `"green"` | **Optimal Load** | `#E6F4EA` | `#1E7E34` |
| `"amber"` | **Rising Load — Caution** | `#FEF3C7` | `#92600A` |
| `"red"` | **High Load Spike — Review** | `#FDE8E8` | `#B91C1C` |

### Trust Badges *(Consistent across Flutter & Next.js)*
| API Field & Value | Exact UI Label | Background | Text |
|---|---|---|---|
| `achievements.status = "self_reported"` | **Self-Reported** | `#EEF2F5` | `#4D6670` |
| `achievements.status = "coach_verified"` | **Coach-Verified** | `#E6F3F5` | `#0E7C8B` |
| `achievements.status = "organizer_verified"` | **Organizer-Verified** | `#FEF3C7` | `#92600A` |
| `form_checks.trust_tag = "self_submitted"` | **Self-Submitted** | `#EEF2F5` | `#4D6670` |
| `form_checks.trust_tag = "coach_witnessed"` | **Coach-Witnessed** | `#E6F4EA` | `#1E7E34` |

### Clip Freshness Indicator
- If `is_outdated == true` (clip older than **14 days**): show amber pill **`Outdated — re-check recommended`**.

---

## 3. Canonical Terminology (Use Exact Names Everywhere)

- **Product pillars:** `Form Check`, `Session Load Guard`, `Coach Readiness Dashboard`, `Track Athlete Passport`
- **MVP movements:** `sprint_start` (**Sprint Start & Drive Phase**), `running_gait` (**Running Gait Mechanics**)
- **No daily check-ins:** Never refer to daily athlete wellness/sleep/soreness forms—workload comes strictly from **coach-logged squad sessions**.
- **Responsible-use phrasing:** Always describe risk warnings as **decision-support risk indicators**, never *medical diagnosis*, *injury prediction*, or *clinical evaluation*.
