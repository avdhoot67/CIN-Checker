# FileSure CIN & LLPIN Checker — Design System Specification

**Visual Direction:** Quiet Legal-Ledger Precision (Light Mode)  
**Implementation Layer:** Pure CSS Custom Properties (`src/styles/tokens.css`), Base & Surface Reset (`src/styles/global.css`), Application Shell (`src/styles/layout.css`), and Component-Scoped CSS Modules (`*.module.css`).  
**Constraints:** Zero third-party CSS/UI libraries, zero external fonts or CDNs (100% CSP-safe), zero inline `style={{}}` attributes (ESLint-enforced), zero decorative emojis.

---

## 1. Design Principles

1. **Trust Before Flair:** FileSure is used by Chartered Accountants, Company Secretaries, corporate lawyers, and compliance analysts. Every surface favors clarity, restraint, and unambiguous verification boundaries over decorative SaaS trends.
2. **Quiet Chrome, Loud Data:** Over 90% of the viewport uses calibrated neutral surfaces and ink tones. Color is reserved strictly for primary actions, active filters, and semantic validation states.
3. **Single Elevation Mechanism:** Containers rely on crisp `1px` hairline borders (`--color-border-subtle`) over a subtly tinted canvas (`--color-canvas`). Drop shadows are reserved for modal overlays (`--shadow-drawer`) and subtle hover elevation — never stacked indiscriminately on static cards.
4. **Honest Visual Encoding:** Validation statuses always distinguish *Format Valid* from *MCA Registry-Verified*, and LLPIN visuals remain explicitly opaque (2 sequential segments only — never CIN-like state, year, or industry fields).
5. **Accessible by Construction:** All foreground/background pairs exceed WCAG 2.1 AA (`>=4.5:1`, targeting `>=5.8:1`), every mobile interactive element meets `>=44px` height, keyboard focus is unmistakable, and modal dialogs trap focus cleanly.

---

## 2. Color Tokens (WCAG 2.1 Verified)

All color tokens are defined in `:root` inside [src/styles/tokens.css](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/styles/tokens.css).

### Neutral Surfaces & Ink

| Token | Value | Role | Verified Contrast |
| :--- | :--- | :--- | :--- |
| `--color-canvas` | `#f7f8fa` | Page background canvas | — |
| `--color-surface` | `#ffffff` | Working panels, table, cards, drawer | — |
| `--color-surface-subtle` | `#f1f4f8` | Table header band, banner, metadata boxes, neutral tags | — |
| `--color-surface-hover` | `#f8fafc` | Table row & subtle control hover surface | — |
| `--color-border` | `#cfd6df` | Form controls, secondary buttons, active dividers | — |
| `--color-border-subtle` | `#e3e8ef` | Hairline `1px` container and table row dividers | — |
| `--color-ink` | `#0f172a` | Primary headings, identifiers, primary labels | `17.85:1` on `#ffffff` |
| `--color-ink-secondary` | `#334155` | Body copy, diagnostic descriptions, table notes | `10.35:1` on `#ffffff` |
| `--color-ink-muted` | `#526071` | Captions, metadata, placeholders, table headers | `6.42:1` on `#ffffff`, `6.04:1` on `#f7f8fa`, `5.82:1` on `#f1f4f8` |

### Brand Accent & Focus

| Token | Value | Role | Verified Contrast |
| :--- | :--- | :--- | :--- |
| `--color-primary` | `#173459` | Primary CTA background, active filter border/fill, brand mark | `12.56:1` with `#ffffff` |
| `--color-primary-hover` | `#102642` | Primary CTA hover state | `15.24:1` with `#ffffff` |
| `--color-primary-active` | `#0b1c33` | Primary CTA pressed state | `17.0:1+` with `#ffffff` |
| `--color-primary-soft` | `#eef3f9` | Active KPI filter tint, secondary hover tint | `11.26:1` with `#173459` |
| `--color-primary-border` | `#b8cbe0` | Subtle navy-tinted borders | — |
| `--color-focus-ring` | `#1d4ed8` | Keyboard `:focus-visible` outline | High visibility |
| `--color-focus-halo` | `rgba(29, 78, 216, 0.16)` | Soft outer ring on focused inputs | — |

### Semantic Status Tokens (Status & Diagnostics Only)

| Status | Background | Border | Text Ink | Indicator Dot | Ink / Bg Contrast |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Format Valid** | `--color-valid-bg: #ecfdf5` | `--color-valid-border: #a7f3d0` | `--color-valid-ink: #065f46` | `--color-valid-dot: #059669` | `7.29:1` (AAA) |
| **Warnings** | `--color-warning-bg: #fffbeb` | `--color-warning-border: #f5d07a` | `--color-warning-ink: #854d0e` | `--color-warning-dot: #d97706` | `6.61:1` (AA+) |
| **Invalid** | `--color-invalid-bg: #fef2f2` | `--color-invalid-border: #f5bcbc` | `--color-invalid-ink: #991b1b` | `--color-invalid-dot: #dc2626` | `7.60:1` (AAA) |
| **Info / Reference** | `--color-info-bg: #f0f6ff` | `--color-info-border: #bfd7f7` | `--color-info-ink: #1e3a8a` | `--color-info-dot: #2563eb` | `9.53:1` (AAA) |
| **Out of Scope** | `--color-oos-bg: #f5f3ff` | `--color-oos-border: #d8cdfc` | `--color-oos-ink: #5b21b6` | `--color-oos-dot: #7c3aed` | `8.19:1` (AAA) |

---

## 3. Typography System

### Font Stacks (100% System / Zero External Requests)
- **UI Sans (`--font-sans`):** `system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif`
- **Data Monospace (`--font-mono`):** `ui-monospace, 'Cascadia Mono', 'SFMono-Regular', Menlo, Consolas, 'Liberation Mono', monospace`
- **Rule:** Use `--font-mono` with `font-variant-numeric: tabular-nums` exclusively for identifiers (`CIN`, `LLPIN`), positional segments, issue codes, row indices, byte/entry counters, and KPI values — never for decorative headings.

### Type Scale (Fixed `rem` Operate-Mode Scale)

| Token | Size | Typical Usage |
| :--- | :--- | :--- |
| `--text-2xs` | `0.6875rem` (`11px`) | Table column headers, anatomy position indices, keyboard shortcut hints |
| `--text-xs` | `0.75rem` (`12px`) | Badges, provenance notes, form hints, KPI labels, footer text |
| `--text-sm` | `0.875rem` (`14px`) | Buttons, table cells, form inputs, diagnostic messages, drawer rows |
| `--text-base` | `0.9375rem` (`15px`) | Default body prose, mobile card identifiers |
| `--text-lg` | `1.0625rem` (`17px`) | Empty state heading, drawer identifier title |
| `--text-xl` | `1.25rem` (`20px`) | Application `<h1>` title, KPI metric figures |
| `--text-2xl` | `1.5rem` (`24px`) | Reserved for major empty/summary emphasis |

### Weights, Line Heights & Tracking
- **Weights:** `--weight-regular: 400`, `--weight-medium: 500`, `--weight-semibold: 600`, `--weight-bold: 700`
- **Line Heights:** `--leading-tight: 1.25`, `--leading-snug: 1.4`, `--leading-normal: 1.55`
- **Letter Spacing:** `--tracking-tight: -0.02em` (headings/titles), `--tracking-normal: 0`, `--tracking-wide: 0.05em` (uppercase `11px` section & table headers)

---

## 4. Spacing, Radii, Elevation & Motion

### Spacing Scale (`4px` Base Unit)
- `--space-1: 0.25rem` (`4px`)
- `--space-2: 0.5rem` (`8px`)
- `--space-3: 0.75rem` (`12px`)
- `--space-4: 1rem` (`16px`)
- `--space-5: 1.25rem` (`20px`)
- `--space-6: 1.5rem` (`24px`)
- `--space-8: 2rem` (`32px`)
- `--space-10: 2.5rem` (`40px`)

### Layout & Container
- `--container-max: 1180px`
- Desktop horizontal padding: `24px` (`--space-6`); Mobile (`<768px`): `16px` (`--space-4`).

### Border Radii
- `--radius-sm: 6px` (compact buttons, keyboard hints, inputs, inline tags)
- `--radius-md: 8px` (buttons, banners, KPI cards, table container, alert boxes)
- `--radius-lg: 12px` (primary input workspace panel, empty state panel, mobile drawer sheet corners)
- `--radius-full: 9999px` (status pills and posture badges only)

### Elevation
- `--shadow-xs: 0 1px 2px rgba(15, 23, 42, 0.04)` (subtle interactive button/card lift)
- `--shadow-sm: 0 2px 6px rgba(15, 23, 42, 0.06)` (hovered interactive cards)
- `--shadow-drawer: -12px 0 32px rgba(15, 23, 42, 0.16)` (modal slide-over drawer)
- `--backdrop-overlay: rgba(15, 23, 42, 0.48)` (drawer backdrop)

### Motion & Reduced-Motion Policy
- `--duration-fast: 140ms` (button hover, border/background state changes)
- `--duration-normal: 200ms` (drawer reveal, active filter transitions)
- `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)`
- Under `@media (prefers-reduced-motion: reduce)`, all animations and transitions collapse to `0.01ms` / `none`.

---

## 5. Component Conventions

### Buttons
- **Primary:** Solid `--color-primary`, white ink, `min-height: 40px` desktop / `44px` mobile, `font-weight: 600`. Only one primary button per view (`Validate Identifiers`).
- **Secondary:** White surface, `1px solid --color-border`, `--color-ink`, hovers to `--color-surface-subtle`. Used for `Load Hypothetical Sample`, `Copy Summary`, `Export CSV`, `Export JSON`, and `Inspect`.
- **Ghost / Tertiary:** Transparent fill, `--color-ink-secondary`, hovers to `--color-surface-subtle`. Used for `Clear` / `Cancel & Clear`.

### Status & Type Badges (`Badge`)
- Compact `rounded-full` pills with `1px` semantic border + soft tinted fill + AAA-grade ink + consistent `14px` inline SVG icon (`stroke-width: 2`).
- Compact table status labels (`Format Valid`, `Format Valid · Warnings`, `Invalid`, `Out of Scope`) always carry the full offline-qualified description in `title` and inside `DecodedDetailDrawer`.

### Interactive KPI Filter Cards (`BatchSummaryBar`)
- Semantic `<button type="button" aria-pressed={...}>` elements arranged in explicit breakpoint grids (`6` cols `>=1024px`, `3` cols `640px–1023px`, `2` cols `<640px`).
- Each card includes a semantic status dot, muted uppercase/sentence label, bold tabular monospace count, and unmistakable active state (`border-color: var(--color-primary)`, `background-color: var(--color-primary-soft)`).

### Data Presentation (`ResultsTable` & `ResultCardList`)
- Desktop (`>=768px`): Clean 6-column table (`#`, `Identifier`, `Type`, `Status`, `Decoded Summary / Primary Diagnostic`, `Details`) with `<th scope="col">`, subtle `--color-surface-subtle` header band, `1px solid --color-border-subtle` row dividers, and hover tint.
- Mobile (`<768px`): Stacked cards displaying row number, type badge, full-width tabular identifier, status/duplicate pills, primary note, and full-width `44px` `Inspect Details` trigger.

### Modal Inspector Drawer (`DecodedDetailDrawer`)
- Desktop: `560px` right-hand slide-over sheet; Mobile (`<768px`): `88dvh` bottom sheet with `12px` top corner radii.
- Enforces `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-describedby`, `Tab`/`Shift+Tab` focus trap, `Escape` close, CSS-class body scroll lock, and trigger focus restoration.
- Displays:
  1. Header: Normalized identifier + full offline-qualified status badge/text + Close button.
  2. Positional Anatomy Strip: 6 segments for `CIN` (`1`, `2–6`, `7–8`, `9–12`, `13–15`, `16–21`); 2 opaque segments for `LLPIN` (`1–3`, `5–8`) paired with the opacity notice.
  3. Errors & Warnings (surfaced immediately above field breakdown whenever present).
  4. Input & Classification metadata (raw vs. normalized, duplicate group).
  5. Detailed Provenance Breakdown (CIN position cards or LLPIN sequential cards or Out-of-Scope guidance).
  6. Informational Notices.
  7. Footer: Offline compliance indicator (`not_verified_offline`) + `Copy Identifier` action.

### Inline SVG Iconography (`Icons.tsx`)
- Hand-authored, zero-dependency `24×24` viewBox stroke icons (`strokeWidth="2"`, `strokeLinecap="round"`, `strokeLinejoin="round"`, `aria-hidden="true"`, `focusable="false"`). No emoji or third-party icon packs.
