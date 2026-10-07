# CivicSense AI - Design System & UI Specification

## 1. Visual Philosophy
CivicSense AI is built as a **mission-critical public infrastructure platform** used by municipal directors, operational dispatchers, field engineers, and civic residents.

The interface prioritizes:
- **Calm, Authoritative Tone:** Deep navy, slate accents, and crisp typography.
- **High Information Density with Clarity:** Clear visual hierarchy, generous spacing tokens, and purposeful data visualization.
- **Accessible & Multimodal Status Indicators:** Never communicate state or risk using color alone. Always combine **color + icon + textual label + quantitative score**.
- **Restrained Animations:** Transitions are purposeful (drawers, modals, map popups, AI step progression) rather than distracting novelty effects.

---

## 2. Color Palette & Tokens

### 2.1 Core Neutral & Brand Tones
```css
:root {
  /* Brand Primary: Deep Civic Navy */
  --civic-navy-900: #0a192f;
  --civic-navy-800: #0f2744;
  --civic-navy-700: #1e3a8a;
  --civic-navy-600: #2563eb;
  --civic-navy-100: #e0e7ff;
  --civic-navy-50:  #eef2ff;

  /* Secondary: Operational Slate & Teal */
  --civic-teal-700: #0f766e;
  --civic-teal-600: #0d9488;
  --civic-teal-500: #14b8a6;
  --civic-teal-100: #ccfbf1;
  --civic-teal-50:  #f0fdfa;

  /* Backgrounds & Surfaces */
  --surface-canvas:  #f8fafc;
  --surface-card:    #ffffff;
  --surface-muted:   #f1f5f9;
  --surface-hover:   #f8fafc;
  --border-subtle:   #e2e8f0;
  --border-strong:   #cbd5e1;

  /* Typography / Ink */
  --text-primary:    #0f172a;
  --text-secondary:  #475569;
  --text-tertiary:   #94a3b8;
  --text-on-navy:    #ffffff;
}
```

### 2.2 Semantic Severity & Risk Levels
| Level | Text / Icon Color | Badge Background | Border Color | Icon |
| :--- | :--- | :--- | :--- | :--- |
| **CRITICAL** | `#B91C1C` (Red 700) | `#FEF2F2` (Red 50) | `#FECACA` (Red 200) | AlertTriangle / OctagonAlert |
| **HIGH** | `#C2410C` (Orange 700) | `#FFF7ED` (Orange 50) | `#FED7AA` (Orange 200) | Flame / AlertCircle |
| **MEDIUM** | `#B45309` (Amber 700) | `#FFFBEB` (Amber 50) | `#FDE68A` (Amber 200) | AlertCircle / Info |
| **LOW** | `#15803D` (Green 700) | `#F0FDF4` (Green 50) | `#BBF7D0` (Green 200) | CheckCircle2 |
| **RESOLVED**| `#0369A1` (Sky 700) | `#F0F9FF` (Sky 50) | `#BAE6FD` (Sky 200) | ShieldCheck |

---

## 3. Typography Scale (Inter Font Family)

```css
--font-family-sans: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

/* Scale */
.text-page-title    { font-size: 1.875rem; line-height: 2.25rem; font-weight: 700; letter-spacing: -0.02em; } /* 30px */
.text-section-title { font-size: 1.375rem; line-height: 1.75rem; font-weight: 600; letter-spacing: -0.01em; } /* 22px */
.text-card-title    { font-size: 1.0625rem; line-height: 1.5rem; font-weight: 600; }                           /* 17px */
.text-body-regular  { font-size: 0.9375rem; line-height: 1.375rem; font-weight: 400; }                       /* 15px */
.text-body-sm       { font-size: 0.8125rem; line-height: 1.125rem; font-weight: 400; }                       /* 13px */
.text-caption       { font-size: 0.75rem; line-height: 1rem; font-weight: 500; text-transform: uppercase; }   /* 12px */
```

---

## 4. Spacing & Radius Rules
- **Spacing Steps:** `4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`, `64px`.
- **Card Border Radius:** `12px` (`rounded-xl` in Tailwind).
- **Button / Input Radius:** `8px` (`rounded-lg`).
- **Badge Radius:** `9999px` (`rounded-full`).
- **Card Shadows:** `0 1px 3px 0 rgb(0 0 0 / 0.05), 0 1px 2px -1px rgb(0 0 0 / 0.05)` (crisp, subtle border emphasis rather than muddy drop-shadows).

---

## 5. Standard Component Guidelines
- **Severity Badge:** Contains both a dot or icon and uppercase text (e.g., `🔴 CRITICAL`).
- **Confidence Indicator:** Expressed as percentage with accompanying qualitative tier (e.g., `96.2% • High Confidence`).
- **AI Processing Progress:** Step indicator with sequential states:
  1. Image uploaded ✓
  2. Defect segmentation & categorization ✓
  3. Severity & dimension calculation ●
  4. Multi-factor risk scoring ○
  5. Priority & SLA assignment ○
- **Action Buttons:**
  - Primary: Deep Navy solid button with white text and focus ring.
  - Secondary: Neutral outline button with dark text.
  - Destructive: Crimson outline or subtle tint.
