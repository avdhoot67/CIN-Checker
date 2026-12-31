# FileSure CIN & LLPIN Checker — Vercel Preview Deployment & Smoke-Testing Checklist

**Target Platform:** Vercel Hobby (Free Personal / Non-Commercial Tier)  
**Expected URL Format:** `https://<project-name>.vercel.app` (and branch previews `https://<project-name>-git-<branch>-<scope>.vercel.app`)

---

## Part 1 — Exact Manual Deployment Steps (Vercel Dashboard)

No hosting CLI or third-party GitHub/Vercel authorization has been triggered automatically. Deploy via Vercel Dashboard as follows:

1. **Review, Commit & Push to GitHub:**
   ```bash
   git status
   git add .
   git commit -m "Release v1.0.0: FileSure CIN & LLPIN Checker (Vercel config)"
   git push -u origin main
   ```
2. **Sign In to Vercel:** Open https://vercel.com and sign in to your free **Hobby** personal account via GitHub.
3. **Import Repository:** Click **Add New…** → **Project** → import `avdhoot67/CIN-Checker`.
4. **Verify Settings (auto-populated from `vercel.json`):**
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Root Directory:** `./`
   - **Environment Variables:** None
5. **Deploy:** Click **Deploy** and open the generated `https://<project-name>.vercel.app` URL.

---

## Part 2 — 16-Point Post-Deployment Smoke-Testing Report (`*.vercel.app`)

> **Instructions:** Execute every row against the live `*.vercel.app` URL in **Chromium**, **Firefox**, and **Safari/WebKit** where available. Replace `Not yet verified` with `Pass` or `Fail` and record actual observed evidence.

**Vercel URL Tested:** _(pending deployment)_  
**Date / Tester:** _(pending)_  
**Browsers Tested:** _(pending)_

| # | Area | Exact Verification Steps | Expected Result | Status | Observed Notes |
| :-: | :--- | :--- | :--- | :---: | :--- |
| 1 | **Desktop layout** | Open `*.vercel.app` URL at `1440×900` and `1024×768`. | Crisp alignment inside `1180px` container, 6-col KPI bar, clean disclaimer, zero clipped text or layout shifts. | Not yet verified | |
| 2 | **Mobile responsiveness (`320px`, `375px`, `390px`)** | Emulate `320px`, `375px`, and `390px` widths; run `document.documentElement.scrollWidth <= window.innerWidth` in console. | `true` at all 3 widths (zero horizontal overflow); 2-col KPI cards, 2×2 type pills, stacked `ResultCardList`, `>=44px` tap targets, wrapped drawer status badge. | Not yet verified | |
| 3 | **CIN validation** | Enter `U62011DL2020PTC123456` and `U52101MH2002PTC123456` → Validate → Inspect both. | Both `Format Valid`; 6-segment CIN anatomy strip displays cleanly; 2002 CIN shows `NIC-2008 Reference Match — Historical Classification May Differ`; `not_verified_offline` shown. | Not yet verified | |
| 4 | **LLPIN validation** | Enter `aaa1234` → Validate → Inspect drawer. | `Format Valid · Warnings` with `LLPIN_NORMALIZED_HYPHEN_INSERTED`, raw `aaa1234` preserved, normalized `AAA-1234`, opaque 2-segment strip, **zero** state/year/NIC fields. | Not yet verified | |
| 5 | **Batch validation** | Click `Load Hypothetical Sample` → `Validate Identifiers`; also test >500 entries and click `Cancel & Clear` mid-run. | Mixed sample processes all 10 entries accurately; cancellation halts cleanly with zero stale result overwrite. | Not yet verified | |
| 6 | **Search & filtering** | Toggle KPI cards (`Warnings`, `Invalid`, `Out of Scope`), type pills (`CIN`, `LLPIN`), and type `MH` in search box. | `aria-pressed` updates visibly; toolbar displays `X of Y shown`; `Reset Filters` restores full list. | Not yet verified | |
| 7 | **Pagination** | Paste 65 synthetic LLPINs (`AAA-0001`..`AAA-0065`) → Validate → navigate `Next` / `Previous` and change rows per page (`25`/`50`/`100`). | Accurate range (`1–50 of 65`, `51–65 of 65`) and smooth page switching. | Not yet verified | |
| 8 | **CSV & JSON exports** | Click `Export CSV` and `Export JSON` on a mixed batch (including an LLPIN). | Both files download cleanly in Chromium/Firefox/Safari; CSV starts with UTF-8 BOM (`EF BB BF`), uses `""` for absent LLPIN metadata, and includes offline disclaimer. | Not yet verified | |
| 9 | **Clipboard functionality** | Click `Copy Summary` in toolbar and `Copy Identifier` in detail drawer. | Button switches to `Copied`, clipboard contains expected offline-qualified text, and reverts after 2s without console errors. | Not yet verified | |
| 10 | **Drawer keyboard accessibility** | Open `DecodedDetailDrawer` via keyboard `Enter`, press `Tab` / `Shift+Tab` repeatedly, then press `Escape`. | Focus stays strictly trapped inside dialog; background page scroll is locked; `Escape` closes drawer and returns focus to triggering `Inspect` button. | Not yet verified | |
| 11 | **Formula-injection handling** | Validate `=CMD()`, `+1+1`, `-2+3`, `@SUM(A1:A2)`, and `\u00A0=1+1` → Export CSV → open raw CSV text. | Every dangerous cell is prefixed with `'` inside RFC-4180 quotes (`"'=CMD()"`, `"' =1+1"`, etc.). | Not yet verified | |
| 12 | **XSS-safe rendering** | Validate `<script>alert(1)</script>`, `<img src=x onerror=alert(1)>`, and `<svg onload=alert(1)>`. | Zero alert dialogs, zero injected DOM elements; rendered strictly as inert text with `UNKNOWN_IDENTIFIER_FORMAT`. | Not yet verified | |
| 13 | **CSP & HTTP response headers** | Run `curl -I https://<project>.vercel.app/` and `curl -I https://<project>.vercel.app/assets/<hash>.js`. | `/` returns `Content-Security-Policy` (`connect-src 'none'`, `frame-ancestors 'none'`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `HSTS`, `COOP`, `CORP`, `Cache-Control: no-cache`; `/assets/*` returns `Cache-Control: public, max-age=31536000, immutable`. | Not yet verified | |
| 14 | **Zero-network privacy verification** | Open DevTools Network tab, clear log, paste identifiers, validate, filter, inspect, copy, export CSV/JSON. | **0** outbound network requests triggered during all user actions. | Not yet verified | |
| 15 | **Browser console errors & SPA fallback** | Inspect Console tab across all scenarios above plus direct navigation to `https://<project>.vercel.app/test-route`. | **0** JavaScript errors, **0** CSP violations, **0** 404 asset errors; `/test-route` serves `index.html` (`200 OK`). | Not yet verified | |
| 16 | **Lighthouse audit** | Run Chrome DevTools Lighthouse (Mobile & Desktop) on the live HTTPS `*.vercel.app` URL. | Record actual observed scores below (target `>=95` across all 4 categories). | Not yet verified | |

### Lighthouse Recorded Scores (To Be Completed on Live Vercel URL)

| Profile | Performance | Accessibility | Best Practices | SEO |
| :--- | :---: | :---: | :---: | :---: |
| **Desktop** | _Not yet measured_ | _Not yet measured_ | _Not yet measured_ | _Not yet measured_ |
| **Mobile** | _Not yet measured_ | _Not yet measured_ | _Not yet measured_ | _Not yet measured_ |
