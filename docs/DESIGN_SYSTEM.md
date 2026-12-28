# KinetiQ — Shared Design System & Terminology Guide (MoraSpirit Maroon)

All clients (`mobile_flutter/` and `web_nextjs/`), the video overlay renderer (`vision_engine.py`), and AI-generated outputs (`llm_service.py`) **must** use the same colors, labels, and terminology so KinetiQ feels like one unified MoraSpirit-aligned product.

> **Important UX Rule:** Keep **Deep Maroon (`#6B0F1A` / `#4A0A12`)** calm and structural for brand identity, headers, and primary buttons. Reserve **bright Red (`#B91C1C` / `#F87171`)** **strictly** for `High Risk` ACWR alerts and flagged biomechanics errors so coaches can spot danger zones immediately.

---

## 1. Brand & Surface Palette

### Light Mode (Default)
| Token | Hex | Flutter (`Color`) | Usage |
|---|---|---|---|
| **MoraSpirit Maroon** | `#6B0F1A` | `Color(0xFF6B0F1A)` | Brand primary, navbar, headers, primary buttons |
| **Deep Burgundy** | `#4A0A12` | `Color(0xFF4A0A12)` | Hover/pressed states, dark hero accents |
| **Soft Maroon Surface** | `#F7EDED` | `Color(0xFFF7EDED)` | Highlighted info cards, active sidebar rows |
| **Background** | `#FBF7F7` | `Color(0xFFFBF7F7)` | App scaffold / page backdrop *(corrected warm off-white)* |
| **Surface & Cards** | `#FFFFFF` | `Color(0xFFFFFFFF)` | Cards, tables, modals |
| **Border** | `#E5D8D9` | `Color(0xFFE5D8D9)` | Card borders, dividers |
| **Primary Text** | `#240A0D` | `Color(0xFF240A0D)` | Headings & primary body copy |
| **Secondary Text** | `#7A5A5E` | `Color(0xFF7A5A5E)` | Captions, timestamps, helper text |

### Dark Mode (Optional / Theme Toggle)
| Token | Hex | Flutter (`Color`) | Usage |
|---|---|---|---|
| **MoraSpirit Crimson** | `#A11D2D` | `Color(0xFFA11D2D)` | Primary buttons & active highlights |
| **Core Maroon** | `#5C1119` | `Color(0xFF5C1119)` | Secondary maroon surfaces |
| **Deep Wine** | `#4D0F18` | `Color(0xFF4D0F18)` | Header bars, emphasized containers |
| **Background** | `#1C090B` | `Color(0xFF1C090B)` | App scaffold / page backdrop |
| **Surface & Cards** | `#2A1013` | `Color(0xFF2A1013)` | Cards, tables, modals *(harmonized with `#1C090B`)* |
| **Primary Text** | `#FFFFFF` | `Color(0xFFFFFFFF)` | Headings & primary body copy |
| **Secondary Text** | `#C7B0B3` | `Color(0xFFC7B0B3)` | Captions, timestamps, helper text |

---

## 2. Semantic Status Colors

### Risk Zones *(Private: Athlete & Coach ONLY — never shown to Scouts)*
| `risk_zone` API value | UI Label | Light Mode (BG / Text) | Dark Mode (BG / Text) |
|---|---|---|---|
| `"green"` | **Optimal (0.8–1.3 ACWR)** | `#E6F6EC` / `#166534` | `#0F2E1E` / `#4ADE80` |
| `"amber"` | **Caution — Rising Load** | `#FEF3C7` / `#B45309` | `#33270B` / `#FBBF24` |
| `"red"` | **High Risk — Review** | `#FEE2E2` / `#B91C1C` | `#3A1519` / `#F87171` |

### Trust Badges *(Distinct from Risk Colors; Consistent across Flutter & Next.js)*
| API Field & Value | Exact UI Label | Light Mode (BG / Text) |
|---|---|---|
| `achievements.status = "self_reported"` | **Self-Reported** | `#EEF2F5` / `#4D6670` |
| `achievements.status = "coach_verified"` | **Coach-Verified** | `#E6F3F5` / `#0E7C8B` |
| `achievements.status = "organizer_verified"` | **Organizer-Verified** | `#FEF3C7` / `#92600A` |
| `form_checks.trust_tag = "self_submitted"` | **Self-Submitted** | `#EEF2F5` / `#4D6670` |
| `form_checks.trust_tag = "coach_witnessed"` | **Coach-Witnessed** | `#E6F6EC` / `#166534` |

### Clip Freshness Indicator
- If `is_outdated == true` (clip older than **14 days**): show amber pill **`Outdated — re-check recommended`** (`#FEF3C7` / `#B45309`).

### Video Overlay HUD (`vision_engine.py`)
- Top HUD banner: **MoraSpirit Maroon** (`#6B0F1A`) with white text.
- Skeleton bones: high-contrast warm white (visible against both red synthetic tracks and green grass).
- Normal joints: gold (`#D4A72C`); flagged joints: bright red (`#B91C1C`).

---

## 3. Canonical Terminology (Use Exact Names Everywhere)

- **Product pillars:** `Form Check`, `Session Load Guard`, `Coach Readiness Dashboard`, `Track Athlete Passport`
- **MVP movements:** `sprint_start` (**Sprint Start & Drive Phase**), `running_gait` (**Running Gait Mechanics**)
- **No daily check-ins:** Never refer to daily athlete wellness/sleep/soreness forms—workload comes strictly from **coach-logged squad sessions**.
- **Responsible-use phrasing:** Always describe risk warnings as **decision-support risk indicators**, never *medical diagnosis*, *injury prediction*, or *clinical evaluation*.
