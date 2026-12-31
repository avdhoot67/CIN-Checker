# FileSure CIN & LLPIN Checker — UI/UX Audit, Design Research & Improvement Plan

**Document Status:** Phase 3 Pre-Implementation Design Audit  
**Scope:** Visual hierarchy, typography, spacing, color palette, component ergonomics, responsive behavior (`375px`, `390px`, `768px`, `1024px`, `1440px`), and WCAG 2.1 AA accessibility across the existing React 19 + TypeScript + CSS Modules implementation.  
**Compliance Constraint:** All UI improvements strictly preserve offline syntactic-validation boundaries (`not_verified_offline`), LLPIN structural opacity (zero fabricated state/year/NIC fields), zero external font/CDN network calls, zero inline `style={{}}` attributes, and zero new runtime dependencies.

---

## 1. Current UI Assessment

### Inspection Methodology

1. **Complete Source & Stylesheet Audit:** Inspected every styling and presentation module in the baseline implementation:
   - `src/styles/tokens.css`, `src/styles/global.css`, `src/styles/layout.css`
   - `src/App.tsx`, `src/App.module.css`
   - `src/components/{Badge,CopyButton,DisclaimerBanner,EmptyState,Icons}.tsx` and CSS Modules
   - `src/features/input/IdentifierInputPanel.*`
   - `src/features/summary/BatchSummaryBar.*`
   - `src/features/results/{ResultsToolbar,ResultsTable,ResultCardList,PaginationControls,DecodedDetailDrawer,resultPresentation}.*`
   - `src/tests/ui/App.test.tsx` and `README.md`
2. **Mathematical WCAG 2.1 Contrast Verification:** Evaluated luminance contrast ratios for all foreground/background color pairs via Node.js calculation.
3. **Responsive Breakpoint & Layout Math Audit:** Audited media queries, grid column tracks, flex-wrapping rules, and mobile touch-target heights (`<768px`) against `375px`, `390px`, `768px`, `1024px`, and `1440px`.
4. **Live Dev Server Note:** The Vite development server was started at `http://127.0.0.1:5173/`; automated Chrome DevTools screenshot capture via the `browser` subagent was blocked by host Chrome remote debugging being disabled (`DevToolsActivePort` `ENOENT`). All visual findings below are verified directly against actual CSS rules, DOM markup, computed contrast math, and React Testing Library DOM output.

### Baseline Quality Summary

The existing Phase 3 baseline is a **structurally solid, cleanly layered foundation** — not a throwaway prototype. It already separates pure validation logic from React UI, uses CSS custom properties and CSS Modules consistently, renders semantic HTML (`<header>`, `<main>`, `<footer>`, `<th scope="col">`, `role="dialog"`, `aria-pressed`, `aria-live="polite"`), avoids external CDNs, and passes 88/88 automated tests.

However, visually and ergonomically it currently reads as a **functional engineering baseline** rather than a refined compliance product suitable for deployment on `filesure.in`:
- Visual hierarchy between the header, bright-blue disclaimer banner, input box, and dashed empty state lacks calm authority.
- Interactive affordances (especially KPI filter cards, table rows, and search/toolbar controls) feel flat and under-differentiated.
- The Decoded Detail Drawer lacks a keyboard focus trap (`Tab` / `Shift+Tab`) and background scroll lock, buries errors/warnings beneath 6 stacked field boxes, and misses an immediate visual 21-character CIN anatomy readout.
- Narrow mobile screens (`375px` / `390px`) have minor wrapping/touch-target gaps (`ResultsToolbar` segmented pills, sample-notice dismiss button, and orphan KPI grid rows at `768px`–`1024px`).

---

## 2. Real-World Design References Researched

| Reference | URL | What Makes Its Design Effective | Typography & Spacing | Navigation & Layout Patterns | Component Styling & Interaction | What FileSure Adopts | What FileSure Must NOT Copy |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Stripe** | https://stripe.com/ | Benchmark for light-mode financial & compliance trust. Crisp surfaces, surgical information density, and zero visual fluff. | Clean sans-serif paired with tabular monospace for IDs, amounts, and codes; tight heading tracking; generous outer whitespace with crisp internal padding. | Clean single-column ledger layouts with side-drawer object inspectors for row details. | Subtle 1px hairline borders, crisp status pills with muted pastel fills and dark high-contrast text, understated hover states. | Ledger-grade light palette, monospace tabular precision for CIN/LLPIN, structured slide-over inspector drawer. | Multi-column marketing hero gradients, complex global billing sidebar navigation (unnecessary for a single-purpose validator). |
| **Linear** | https://linear.app/ | Exceptional visual restraint ("quiet chrome"). 90% neutral grayscale + single intentional accent; zero gratuitous shadows. | Strict weight contrast (`500`/`600` headers vs. `400` body), tight tracking (`-0.02em`), crisp micro-labels. | Uncluttered horizontal filter/toolbar bars that stay quiet until active. | Crisp 1px borders, instant `150ms` state transitions, keyboard-first shortcuts (`Cmd/Ctrl+Enter`, `Escape`). | Monochrome neutral foundation, restrained borders over heavy shadows, `Ctrl+Enter` / `Cmd+Enter` submit ergonomics. | Dark-first default aesthetic (compliance/legal professionals work primarily in daylight/office document workflows; light mode is superior here). |
| **Vercel** | https://vercel.com/ | High-contrast monochrome clarity, unmistakable primary vs. secondary button hierarchy, and crisp hairline dividers. | Tight negative tracking on titles, restrained type scale without oversized headings, strict monospace for tokens/identifiers. | Clean max-width container (`~1200px`), uncluttered top bar with status/posture indicator, clean tabular logs. | Clear active pill states, crisp focus rings, disciplined button shapes across all controls. | High-contrast primary button, crisp hairline dividers, quiet posture badge in header. | Stark pure-black/pure-white contrast extremes or decorative marketing bento grids. |
| **Resend** | https://resend.com/ | Developer-focused clarity for technical payloads and status inspection; communicates verification states unambiguously. | Compact, legible log typography with clear code/identifier styling and high contrast status chips. | Clean log table paired with focused detail views for headers, diagnostics, and copy actions. | Minimalist status badges with icon + label, low-friction one-click copy buttons with immediate visual confirmation. | Clear diagnostic code presentation (`[pos 9–12]`, issue code badges), immediate feedback on copy/export actions. | Dark developer marketing aesthetic or API-key management chrome. |

---

## 3. GitHub Repositories Examined

| Repository | URL | Architectural & Visual Takeaways | Adopted by FileSure | Deliberately Excluded |
| :--- | :--- | :--- | :--- | :--- |
| **Tremor** | https://github.com/tremorlabs/tremor | "Show the data, hide the chrome." Crisp light-mode KPI `Card`s (`bg-white`, `border-gray-200`, muted `text-xs` label over strong tabular metric), ring-inset semantic `Badge`s (`emerald`/`amber`/`red` tints with high-contrast inks), and uncluttered horizontal-divider `Table`s. | Ring-inset status badges, crisp horizontal table row dividers, strong muted-label / bold-tabular-value KPI card hierarchy. | Tailwind dependency, chart/sparkline visual chrome (not applicable to format validation). |
| **shadcn/ui** | https://github.com/shadcn-ui/ui | Semantic CSS variable architecture (`background`, `surface`, `border`, `ring`), multi-layer accessible focus rings (`ring-2` + offset), clean segmented controls, and uniform button/input heights (`36px`–`40px` desktop). | Expanded semantic CSS custom-property system in `tokens.css`, refined focus halo + ring, uniform control sizing and border radii. | Tailwind CSS or Radix runtime installation (FileSure remains zero-UI-dependency CSS Modules per ADR-002). |
| **Radix UI Primitives** | https://github.com/radix-ui/primitives | Gold standard for WAI-ARIA `Dialog` / drawer mechanics: strict `Tab` / `Shift+Tab` keyboard focus trap, `aria-modal="true"`, `aria-labelledby` + `aria-describedby`, `Escape` dismissal, background scroll lock, and automatic trigger focus restoration. | Native zero-dependency implementation of Radix's `Dialog` focus trap, `aria-describedby`, and body scroll lock inside `DecodedDetailDrawer`. | Installing `@radix-ui/react-dialog` package (zero-dependency architecture preserved). |
| **Cal.com** | https://github.com/calcom/cal.com | Clean light-mode B2B SaaS form usability: calm off-white canvas behind white form panels, unmistakable form labels/hints, subtle secondary actions, and accessible mobile layouts. | Calm canvas/surface separation, clear form helper hierarchy, uncluttered button groupings. | Complex multi-pane scheduling navigation and theming switchers. |
| **TanStack Table** | https://github.com/TanStack/table | Clean enterprise table ergonomics: sticky/distinct header band, subtle row hover, disciplined column alignment (numeric index right/compact, primary ID strong, actions compact), integrated toolbar search & faceted filters. | Table header band refinement, balanced column proportions, active filter count feedback in toolbar. | Installing `@tanstack/react-table` (our client-side pagination & filter logic is lightweight and already tested). |
| **Midday** | https://github.com/midday-ai/midday | Refined financial ledger aesthetics in light mode: subtle hairline dividers (`#e4e4e7` / `#e3e8ef`), calm typography, scannable financial row metadata, and clean right-hand slide-over inspection panels. | Financial-ledger surface restraint and clean slide-over inspector rhythm. | Next.js / Tailwind / AI inbox chrome. |
| **Dub** | https://github.com/dubinc/dub | Clean modern SaaS toolbar and card composition: sharp 1px borders, cohesive rounded corners (`8px`–`12px`), crisp search inputs with inline leading icons, and responsive card fallbacks. | Leading search icon in toolbar input, crisp border-first elevation without muddy drop shadows. | Analytics charts and marketing landing visuals. |

---

## 4. Design Strengths (Preserved from Baseline)

1. **Disciplined Zero-Dependency Token Foundation:** `tokens.css` already centralizes semantic colors, system font stacks (CSP-safe, zero external network calls), and spacing variables.
2. **Honest Compliance Posture:** Persistent `DisclaimerBanner`, `not_verified_offline` footer tag, and explicit LLPIN opacity notice prevent false confidence.
3. **Responsive Dual-View Architecture:** Desktop `ResultsTable` (`>=768px`) switches cleanly to stacked `ResultCardList` cards (`<768px`), and `DecodedDetailDrawer` adapts from right-hand slide-over to bottom sheet on mobile.
4. **Solid Baseline Accessibility:** Semantic landmarks, `<th scope="col">`, `aria-pressed` filter cards, `aria-live="polite"` status region, `Escape`-to-close, and trigger focus restoration are already wired and tested.
5. **Strict Pure-Domain Separation:** Zero React or DOM imports leak into validation, reference data, or export serialization modules.

---

## 5. Design Weaknesses Discovered

### Critical Usability & Accessibility Gaps (P0)
1. **No Keyboard Focus Trap or Background Scroll Lock in `DecodedDetailDrawer`:** While `Escape` closes the drawer and restores focus, pressing `Tab` or `Shift+Tab` inside the modal dialog lets focus escape to background inputs and buttons behind the backdrop, violating WAI-ARIA modal dialog expectations. Background page scroll is also unlocked while the drawer is open.
2. **Missing `aria-describedby` on Modal Dialog:** The dialog sets `aria-labelledby` (the identifier) but omits `aria-describedby` for its full offline-qualified validation status, forcing screen-reader users to step into the content to hear the status immediately on open.
3. **Mobile Touch Targets & Narrow-Viewport Wrapping (`375px` / `390px`):**
   - `IdentifierInputPanel.module.css` `.dismissBtn` (`padding: 0.15rem 0.5rem`) is ~24px tall — far below the 44px mobile touch-target floor.
   - `ResultsToolbar.module.css` `.pillGroup` uses `display: inline-flex` without wrapping or mobile grid adaptation; with 4 buttons (`All Types`, `CIN`, `LLPIN`, `Out of Scope`) at `min-height: 44px` on `375px` width, pills can crowd or push horizontally.
   - `BatchSummaryBar.module.css` uses `repeat(auto-fit, minmax(140px, 1fr))`, which produces an unbalanced 5+1 orphan row around `900px–1024px` and 4+2 around `768px`.

### Major Visual Hierarchy & UX Weaknesses (P1)
4. **Loud Full-Width Blue `DisclaimerBanner`:** Using bright `--color-info-bg` (`#eff6ff`) + `#bfdbfe` + `#1e40af` immediately below the white header draws disproportionate visual urgency compared to the primary input workspace, making the top of the page feel like a perpetual error/info alert rather than an authoritative compliance tool.
5. **Competing "Load Hypothetical Sample" CTAs & Dashed Empty State:** On first load, users see a bordered `Load Hypothetical Sample` button inside `IdentifierInputPanel` *and* a stronger navy-outlined `Load Hypothetical Sample` button inside a dashed-border `EmptyState` immediately below. The dashed container also looks like a drag-and-drop file upload zone even though the app accepts pasted text.
6. **Missing Live Entry Count & Keyboard Submit Ergonomics:** `IdentifierInputPanel` displays UTF-8 bytes (`0 / 262,144`) but gives no live estimated token count against the `2,000`-entry cap and lacks `Ctrl+Enter` / `Cmd+Enter` submit support for power users.
7. **Under-Communicated Interactivity on `BatchSummaryBar` Cards:** The 6 KPI cards look like static stat tiles rather than interactive toggle filters, lacking status indicator dots and clear hover/active visual affordances.
8. **Drawer Diagnostic Order & Missing Visual CIN Anatomy:** In `DecodedDetailDrawer`, Errors and Warnings appear at the very *bottom* of the scrollable drawer — below Input metadata and all 6 CIN field cards. When inspecting a warning or invalid CIN, users must scroll past 6 boxes to read why the identifier failed or warned. Furthermore, a 21-character CIN is shown only as an unbroken monospace string rather than a scannable 6-segment positional breakdown (`1 | 2–6 | 7–8 | 9–12 | 13–15 | 16–21`).
9. **Flat Toolbar & Missing Filtered Count Feedback:** `ResultsToolbar` lacks a leading search icon, has no visual count showing how many rows match the active filter (`Showing X of Y` when filtered), and groups filter controls and export actions with uniform visual weight.

### Secondary Refinements (P2)
10. **Token Scale & Browser Surface Defaults:** `tokens.css` lacks explicit weight, line-height, tracking, focus-halo, and motion-duration tokens, and `global.css` leaves `::selection`, `caret-color`, and `prefers-reduced-motion` unstyled.
11. **Dual Elevation ("Ghost Cards"):** Several panels combine a `1px` border with `box-shadow: var(--shadow-sm)` indiscriminately; reserving shadows strictly for interactive elevation and overlays makes 1px hairline borders look noticeably sharper.
12. **Table Column Alignment & Scanning Polish:** `#` column lacks explicit narrow width, `Details` column header isn't right-aligned with its action button, and `ResultsTable` lacks crisp row-hover transition timing.

---

## 6. Proposed Visual Direction

**Identity:** **Quiet Legal-Ledger Precision (Light Mode)**

- **Mood & Posture:** Trustworthy, calm, exacting — modeled on institutional financial/compliance software (Stripe Dashboard, Midday) and high-craft developer tools (Linear, Vercel), tailored to Indian CAs, company secretaries, and legal teams working in daytime office environments.
- **No Dark Mode in v1:** Light mode is deliberately retained as the primary mode because compliance workflows involve cross-referencing PDFs, Excel workbooks, MCA filings, and legal notices on bright office monitors. Adding an unnecessary theme toggle adds maintenance surface without user value.
- **Surface System:** Calm cool-neutral paper canvas (`#f7f8fa`) supporting crisp white working surfaces (`#ffffff`) and subtle structural bands (`#f1f4f8`), separated by precise `1px` hairline borders (`#e3e8ef` / `#cfd6df`). Shadows are reserved exclusively for the slide-over drawer and subtle interactive hover lift.
- **Color Discipline:** 90%+ monochrome slate/ink neutrals + one deep institutional compliance navy (`#173459`) for primary CTAs and active selections. Semantic emerald, amber, crimson, slate-blue, and violet appear *strictly* on validation status badges, diagnostics, and KPI figures — never on decorative chrome.
- **Typography:** Zero-network system sans-serif for crisp UI hierarchy (tight `-0.02em` heading tracking, balanced weights) paired with tabular monospace (`font-variant-numeric: tabular-nums`) exclusively for identifiers, positional segments, issue codes, row numbers, and metrics.

---

## 7. Design Token Changes

Full token specifications are documented in [docs/design-system.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/design-system.md). Summary of key upgrades to `src/styles/tokens.css`:

| Category | Baseline | Upgraded Token Direction | Rationale |
| :--- | :--- | :--- | :--- |
| **Canvas & Borders** | `#f8fafc` / `#e2e8f0` / `#cbd5e1` | `#f7f8fa` canvas, `#f1f4f8` subtle band, `#e3e8ef` subtle hairline, `#cfd6df` control border | Sharper, less generic-Tailwind neutral ledger separation. |
| **Muted Ink** | `#475569` | `#526071` (verified `6.42:1` on white, `6.04:1` on canvas, `5.82:1` on subtle) | Calmer visual hierarchy while comfortably exceeding WCAG AA (`>=4.5:1`). |
| **Brand Accent** | `#1e3a5f` / `#2563eb` focus | `#173459` primary (`12.56:1` with white), `#102642` hover, `#eef3f9` soft, `#1d4ed8` focus ring + `rgba(29, 78, 216, 0.16)` focus halo | Deeper institutional authority and clearer keyboard focus visibility. |
| **Semantic Status** | 3 tokens per status | Refined borders/inks + semantic dot tokens (`--color-valid-dot`, etc.), all verified `6.6:1–9.5:1` | Crisp status indicators in KPI cards and badges without loud oversaturation. |
| **Type & Rhythm** | Sizes only (`--text-xs`..`2xl`) | Adds `--text-2xs`, `--weight-*`, `--leading-*`, `--tracking-*`, `--space-10`, `--duration-*`, `--ease-out`, `--radius-*` (`6px`/`8px`/`12px`) | Eliminates magic numbers across CSS Modules and standardizes motion/radii. |
| **Container Width** | `1200px` | `1180px` | Optimal measure for desktop compliance table without sprawling columns at `1440px`. |

---

## 8. Component-Level Improvement Plan (A–H)

### A. Application Shell (`layout.css`, `App.tsx`, `App.module.css`)
- Refine header rhythm: crisp `34px` navy brand mark, tightened title tracking (`-0.02em`), concise subtitle, and a subtle bordered posture pill (`100% Client-Side · Zero Uploads`) using neutral surface + subtle green status dot rather than heavy tinted fill.
- Clean footer separation with concise offline reminder and NIC-2008 provenance summary.
- Keep zero decorative navigation links (no fake Dashboard/Pricing/Docs links).

### B. Disclaimer Banner (`DisclaimerBanner.tsx`, `.module.css`)
- Restyle from full-width loud blue alert to a calm, authoritative neutral compliance bar (`--color-surface-subtle` background, `1px solid --color-border`, crisp navy icon badge, strong primary lead sentence + secondary supporting guidance). Preserves full verbatim compliance warning (`Not MCA21 registry-verified`, no check digit, verify on `mca.gov.in`) without visually overwhelming the workspace.

### C. Input Panel (`IdentifierInputPanel.tsx`, `.module.css`)
- Add live estimated entry count (`N entries · X / 262,144 UTF-8 bytes`) when within byte limit, plus an amber approaching-limit state (`>85%`) and crimson over-limit state (`>100%`).
- Support `Ctrl+Enter` / `Cmd+Enter` keyboard shortcut in the textarea to submit validation immediately, with a subtle keyboard hint next to the primary CTA.
- Improve textarea contrast, focus halo, and placeholder readability; ensure sample-active notice bar has a mobile-safe `44px` dismiss target.

### D. Batch Summary (`BatchSummaryBar.tsx`, `.module.css`)
- Use explicit breakpoint-aware grid tracks: `6` columns on desktop (`>=1024px`), `3` columns on tablet (`640px–1023px`), and `2` columns on mobile (`<640px`) — eliminating orphan rows at every audited viewport.
- Add crisp status indicator dots, subtle filter hint, and unambiguous active (`aria-pressed="true"`) ring styling.
- Present the secondary run metadata (unique keys, CIN/LLPIN counts, empty slots skipped, IST reference year, elapsed ms) in a clean horizontal key-value footnote strip.

### E. Results Section (`ResultsToolbar`, `ResultsTable`, `ResultCardList`, `PaginationControls`)
- **ResultsToolbar:** Add a clean leading `SearchIcon` inside the search input, show active match count (`Filtered: X of Y`) when any filter or search is active, and adapt the type segmented control to a clean responsive `2×2` grid on narrow mobile viewports (`<520px`) with `>=44px` height.
- **ResultsTable:** Crisp hairline dividers, subtle uppercase `11px` header band, dedicated narrow right-aligned `#` column, structured identifier cell (strong mono primary ID + compact `Dup ×N` badge + muted `Raw:` line), balanced `noteCell` line-height, and right-aligned `Inspect` action button.
- **ResultCardList:** Structured mobile ledger cards (`<768px`) with crisp header bar, bold tabular identifier, clean status/duplicate badge row, readable summary, and full-width `44px` inspect button.
- **PaginationControls:** Cleanly aligned bar with tabular range readout, rows-per-page selector, and Previous/Next controls (`>=44px` on mobile).

### F. Decoded Detail Drawer (`DecodedDetailDrawer.tsx`, `.module.css`)
- **P0 Focus Trap & Scroll Lock:** Trap `Tab` / `Shift+Tab` inside the dialog, lock `document.body` scroll via CSS class, add `aria-describedby` for status summary, and retain `Escape` dismissal + trigger focus restoration.
- **Visual Identifier Anatomy Strip:**
  - **CIN:** Crisp 6-segment positional strip (`Pos 1`, `2–6`, `7–8`, `9–12`, `13–15`, `16–21`) displaying each sliced segment in monospace above its label so professionals can read CIN structure instantly.
  - **LLPIN:** Crisp 2-segment strip (`Pos 1–3 Prefix`, `-`, `Pos 5–8 Serial`) directly above the prominent opacity notice — strictly **zero** state, incorporation year, or NIC fields.
- **Diagnostics Surfaced First:** Display Errors and Warnings immediately after Input & Classification (before the 6-card field breakdown) so anomalies are visible without scrolling.
- **Clean Provenance & Footer:** Crisp key-value metadata block, subtle provenance tags per decoded field, human-readable offline reminder alongside `registryVerificationStatus: not_verified_offline`, and `Copy Identifier` button.

### G. Empty State (`EmptyState.tsx`, `.module.css`)
- Replace dashed border with a clean solid hairline card (`--color-surface`, `1px solid --color-border-subtle`).
- Upgrade the two synthetic example previews into crisp segmented anatomy reference tiles (`U · 62011 · DL · 2020 · PTC · 123456` and `AAA - 1234`) that educate first-time users immediately without auto-populating fake results.
- Style the empty state's `Load Hypothetical Sample` button as a refined secondary action so it complements rather than competes with the input panel's primary CTA.

### H. Mobile Interface (`375px`, `390px`, `768px`, `1024px`, `1440px`)
- `375px` & `390px`: Stacked header posture pill, single-column input actions (`min-height: 44px`), `2×3` KPI grid (`min-height: 68px`), responsive `2×2` type-filter grid + full-width search + full-width/paired export controls (`>=44px`), mobile `ResultCardList` cards, and `88dvh` bottom-sheet drawer with `44px` close button. Zero horizontal scroll overflow.
- `768px`: Clean tablet transition — `3×2` KPI grid, desktop table with smooth horizontal scroll safety if narrow, well-proportioned toolbar wrapping.
- `1024px` & `1440px`: Single-row `6`-card KPI bar, single-row toolbar, full 6-column desktop ledger table inside `1180px` max-width container, `560px` right-hand slide-over detail drawer.

---

## 9. Mobile & Accessibility Improvements Summary

- **WAI-ARIA Modal Dialog Compliance:** Keyboard focus trap (`Tab` / `Shift+Tab`), `aria-modal="true"`, `aria-labelledby`, `aria-describedby`, `Escape` dismissal, background scroll lock, and trigger focus restoration.
- **WCAG 2.1 AA+ Contrast:** Every text/surface token pair mathematically verified between `5.82:1` and `17.85:1`.
- **Touch Target Guarantee (`>=44px`):** Every mobile interactive control (`<768px`), including sample-notice dismiss, segmented filter pills, KPI cards, pagination buttons, copy/export buttons, and drawer close button, enforces `min-height: 44px`.
- **Reduced Motion Compliance:** All CSS transitions and drawer entrance motion automatically disable under `@media (prefers-reduced-motion: reduce)`.
- **Keyboard Productivity:** `Ctrl+Enter` / `Cmd+Enter` submits validation from the textarea without requiring pointer navigation.

---

## 10. Prioritized Implementation Sequence

| Priority | ID | Improvement | Why Needed |
| :--- | :--- | :--- | :--- |
| **P0** | UI-P0-1 | Implement `Tab`/`Shift+Tab` focus trap, `aria-describedby`, and CSS-class body scroll lock in `DecodedDetailDrawer` | Prevents keyboard focus from leaking behind modal backdrop (WAI-ARIA modal requirement). |
| **P0** | UI-P0-2 | Fix `<768px` mobile touch targets (`>=44px`) on sample dismiss, toolbar pills, and responsive grid wrapping at `375px`/`390px` | Eliminates cramped tap targets and horizontal crowding on small phones. |
| **P1** | UI-P1-1 | Upgrade centralized design tokens (`tokens.css`, `global.css`, `layout.css`) with refined ledger palette, type/motion tokens, reduced-motion, and browser surface polish | Establishes cohesive, restrained visual foundation across all components. |
| **P1** | UI-P1-2 | Refine `DisclaimerBanner` into a calm, authoritative compliance bar | Maintains high legal trust without flooding the top viewport with loud blue alert styling. |
| **P1** | UI-P1-3 | Enhance `IdentifierInputPanel` with live entry count estimate, threshold warning state, and `Ctrl+Enter` / `Cmd+Enter` submit shortcut | Gives immediate batch-size feedback and fast keyboard workflow for compliance users. |
| **P1** | UI-P1-4 | Upgrade `BatchSummaryBar` with explicit 6/3/2 responsive grid, status dots, and crisp active filter affordances | Prevents orphan cards at `768px`/`1024px` and makes filterability unmistakable. |
| **P1** | UI-P1-5 | Add visual segmented CIN (6-part) & opaque LLPIN (2-part) anatomy strip in `DecodedDetailDrawer` and surface Errors/Warnings above field cards | Dramatically improves diagnostic scannability while preserving strict LLPIN opacity. |
| **P1** | UI-P1-6 | Upgrade `ResultsToolbar`, `ResultsTable`, `ResultCardList`, and `PaginationControls` (search icon, filtered count indicator, crisp hairline table hierarchy) | Elevates primary data presentation to Stripe/Tremor-grade scannability. |
| **P1** | UI-P1-7 | Refine `EmptyState` (solid hairline surface, segmented synthetic anatomy reference tiles, non-competing secondary CTA) | Teaches CIN vs. LLPIN structure cleanly without looking like a file-drop zone. |
| **P2** | UI-P2-1 | Add UI regression tests for focus trap, `Ctrl+Enter` shortcut, live entry count, and CIN anatomy strip in `src/tests/ui/App.test.tsx` | Verifies all newly introduced accessibility and UX behaviors automatically. |
| **P3** | UI-P3-1 | Subtle `prefers-reduced-motion`-safe slide/fade entrance for `DecodedDetailDrawer` and micro-transitions on interactive controls | Adds quiet polish without decorative clutter. |
