# KinetiQ × MoraSpirit — Balanced Design System (65 / 20 / 10 / 5)

All clients (`mobile_flutter/` and `web_nextjs/`), the video overlay renderer (`vision_engine.py`), and AI-generated outputs (`llm_service.py`) **must** follow this palette and terminology so KinetiQ feels like one unified product.

> **Key Usage Rules:**
> - **Crimson vs. High Risk Red:** Keep primary Light Mode buttons/headers on **MoraSpirit Maroon (`#6B0F1A`)** and use **Core Crimson (`#B20016` / `#D91A2A`)** sparingly so **`High Risk` (`#FEE2E2` / `#B91C1C`)** stands out unmistakably on the Coach Readiness Dashboard.
> - **Gold vs. Caution Amber:** Always pair badges with **clear icons + text** (trophy/shield for achievements, warning triangle for `Caution`), and use **dark text (`#1F0A0C` or `#92400E`)** on light gold pills (`#FEF08A`) for contrast. Keep `Coach-Verified` in muted teal (`#0E7C8B`) so Gold represents `Organizer-Verified` medals/awards.

---

## 1. Light Mode (Default)

### Surfaces & Base — 65% Use
| Token | Hex | Flutter (`Color`) | Usage |
|---|---|---|---|
| **Background (Warm Ivory)** | `#FAF8F6` | `Color(0xFFFAF8F6)` | Primary canvas, generous white space |
| **Surface & Cards (Pure White)** | `#FFFFFF` | `Color(0xFFFFFFFF)` | Containers, panels, data cards |
| **Pale Cream Accent** | `#FFFBEB` | `Color(0xFFFFFBEB)` | Sub-cards, highlighted callouts |

### Typography — 20% Use
| Token | Hex | Flutter (`Color`) | Usage |
|---|---|---|---|
| **Primary Text (Deep Charcoal Burgundy)** | `#1F0A0C` | `Color(0xFF1F0A0C)` | Body text, headings, data numbers |
| **Secondary Text (Muted Warm Slate)** | `#6E5558` | `Color(0xFF6E5558)` | Labels, captions, metadata |

### Brand & Accents — 10% Use (Controlled Red & Gold)
| Token | Hex | Flutter (`Color`) | Usage |
|---|---|---|---|
| **Brand Primary (MoraSpirit Maroon)** | `#6B0F1A` | `Color(0xFF6B0F1A)` | Headers, primary buttons, key identity |
| **Core Crimson (Athletic Accent)** | `#B20016` | `Color(0xFFB20016)` | Key interactive elements, highlights *(use sparingly)* |
| **Athletic Gold** | `#F59E0B` | `Color(0xFFF59E0B)` | Achievements, medals, `Organizer-Verified` highlights |
| **Pale Gold** | `#FEF08A` | `Color(0xFFFEF08A)` | Soft yellow tag backgrounds *(pair with `#1F0A0C` / `#92400E` text)* |

---

## 2. Dark Mode

### Surfaces & Base — 65% Use
| Token | Hex | Flutter (`Color`) | Usage |
|---|---|---|---|
| **Background (Deep Wine-Black)** | `#140507` | `Color(0xFF140507)` | Primary dark canvas |
| **Surface & Cards (Deep Burgundy-Charcoal)** | `#1F0B0E` | `Color(0xFF1F0B0E)` | Containers, panels, cards |
| **Pale Tint Card (Subtle Maroon-Grey)** | `#2A1115` | `Color(0xFF2A1115)` | Secondary blocks, highlights |

### Typography — 20% Use
| Token | Hex | Flutter (`Color`) | Usage |
|---|---|---|---|
| **Primary Text (Crisp White)** | `#FFFFFF` | `Color(0xFFFFFFFF)` | Text, headings, primary numbers |
| **Secondary Text (Muted Warm Silver)** | `#C7B0B3` | `Color(0xFFC7B0B3)` | Subtitles, secondary captions |

### Brand & Accents — 10% Use (Controlled Red & Gold)
| Token | Hex | Flutter (`Color`) | Usage |
|---|---|---|---|
| **Brand Primary (MoraSpirit Crimson)** | `#A11D2D` | `Color(0xFFA11D2D)` | Prominent buttons, navigation, active tabs |
| **Athletic Accent (Vivid Crimson)** | `#D91A2A` | `Color(0xFFD91A2A)` | Core interactive elements, key highlights *(use sparingly)* |
| **Athletic Gold** | `#FBBF24` | `Color(0xFFFBBF24)` | Achievements, medals *(pair with trophy icon)* |
| **Pale Gold Accent** | `#FEF08A` | `Color(0xFFFEF08A)` | Secondary tags, medal highlights *(dark text)* |

---

## 3. Status Badges — 5% Use (Sparse)

### Risk Zones *(Private: Athlete & Coach ONLY — never shown to Scouts)*
| `risk_zone` API value | UI Label | Light Mode (BG / Text) | Dark Mode (BG / Text) |
|---|---|---|---|
| `"green"` | **Optimal (0.8–1.3 ACWR)** | `#EEF6EC` / `#166534` | `#0F2E1E` / `#4ADE80` |
| `"amber"` | **Caution (Weekly Spike)** | `#FEF3C7` / `#B45309` | `#33270B` / `#FBBF24` |
| `"red"` | **High Risk (Overexertion)** | `#FEE2E2` / `#B91C1C` | `#3A1519` / `#F87171` |

### Trust Badges *(Consistent across Flutter & Next.js)*
| API Field & Value | Exact UI Label | Light Mode (BG / Text) |
|---|---|---|
| `achievements.status = "self_reported"` | **Self-Reported** | `#EEF2F5` / `#4D6670` |
| `achievements.status = "coach_verified"` | **Coach-Verified** | `#E6F3F5` / `#0E7C8B` |
| `achievements.status = "organizer_verified"` | **Organizer-Verified** | `#FEF08A` / `#92400E` *(trophy/shield icon)* |
| `form_checks.trust_tag = "self_submitted"` | **Self-Submitted** | `#EEF2F5` / `#4D6670` |
| `form_checks.trust_tag = "coach_witnessed"` | **Coach-Witnessed** | `#EEF6EC` / `#166534` |

### Clip Freshness Indicator
- If `is_outdated == true` (clip older than **14 days**): show amber pill **`Outdated — re-check recommended`** (`#FEF3C7` / `#B45309`).

### Video Overlay HUD (`vision_engine.py`)
- Top HUD banner: **MoraSpirit Maroon** (`#6B0F1A`) with white text.
- Skeleton bones: high-contrast warm white (visible against both red synthetic tracks and green grass).
- Normal joints: gold (`#D4A72C`); flagged joints: bright red (`#B91C1C`).

---

## 4. Canonical Terminology (Use Exact Names Everywhere)

- **Product pillars:** `Form Check`, `Session Load Guard`, `Coach Readiness Dashboard`, `Track Athlete Passport`
- **MVP movements:** `sprint_start` (**Sprint Start & Drive Phase**), `running_gait` (**Running Gait Mechanics**)
- **No daily check-ins:** Never refer to daily athlete wellness/sleep/soreness forms—workload comes strictly from **coach-logged squad sessions**.
- **Responsible-use phrasing:** Always describe risk warnings as **decision-support risk indicators**, never *medical diagnosis*, *injury prediction*, or *clinical evaluation*.
