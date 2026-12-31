# FileSure CIN & LLPIN Checker — Frontend Security Audit

**Audit Date:** Phase 4 Pre-Deployment Security Review  
**Architecture Posture:** 100% client-side static Single-Page Application (zero backend, zero database, zero user telemetry, zero third-party runtime network requests).

---

## 1. Threat Model & Privacy Boundary

- **Assets:** User-pasted corporate identifiers (CINs, LLPINs, and accidentally pasted PANs/GSTINs/DINs or arbitrary spreadsheet pastes).
- **Primary Security Goals:**
  1. Never transmit user-entered identifiers over the network.
  2. Never execute untrusted user input in the browser DOM (XSS).
  3. Never allow exported CSV files to execute formulas in Microsoft Excel, LibreOffice Calc, or Google Sheets (CSV Formula Injection).
  4. Prevent browser-side denial of service (ReDoS, oversized paste hangs, prototype pollution).
  5. Enforce strict Content Security Policy (CSP) and clickjacking protection at the static hosting edge.

---

## 2. XSS & DOM Injection Audit

| Control | Implementation Evidence | Verification Result |
| :--- | :--- | :--- |
| **No Raw HTML Injection** | `eslint.config.js` forbids `dangerouslySetInnerHTML` (`no-restricted-syntax` error). Verified `0` occurrences across `src/`. | **Pass** |
| **No Inline Style Injection** | `eslint.config.js` forbids JSX `style={...}` (`no-restricted-syntax` error), enabling strict `style-src 'self'` CSP without `'unsafe-inline'`. | **Pass** |
| **Inert Text Rendering** | All raw inputs, normalized values, diagnostics, and decoded labels render exclusively via React text nodes. | **Pass** |
| **Active Payload Tests** | Tested `<script>alert(1)</script>`, `<img src=x onerror=alert(1)>`, `<svg onload=alert(1)>`, `javascript:alert(1)`, CSV-quoted strings, and Cyrillic homoglyphs (`ААА-1234`) in `App.test.tsx`, `productionReadiness.test.ts`, and `ProductionScenarios.test.tsx`. Zero `<script>`, `<img>`, or `<svg onload>` elements injected into DOM. | **Pass** |
| **User-Controlled Attributes** | No user-supplied strings are passed to `href`, `src`, `action`, `innerHTML`, or `eval`. | **Pass** |

---

## 3. CSV Formula Injection & Export Safety Audit

Inspected [src/utils/csvSerialize.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/utils/csvSerialize.ts) and [src/services/formatResults.ts](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/src/services/formatResults.ts):

- **Trigger Coverage:** Neutralizes any cell matching `/^[ \t\r\n\u00A0]*[=+\-@\t\r\n]/` by prepending a single quote (`'`) **before** RFC-4180 field quoting.
- **Phase 4 Hardening Fix (`PROD-06`):** Extended leading-whitespace matching to include Unicode non-breaking space (`\u00A0`) so NBSP-prefixed formulas copied from PDFs/Word documents (e.g. `\u00A0=CMD()`) are neutralized in the `Raw Input` column as well as the normalized column.
- **RFC-4180 Quoting & BOM:** Every cell is wrapped in double quotes with internal quotes doubled (`""`), rows terminate with `\r\n`, and downloads start with UTF-8 BOM (`\uFEFF`) for Windows Excel compatibility.
- **Absent Metadata Safety:** LLPIN, `OUT_OF_SCOPE`, and `UNKNOWN` rows emit empty strings `""` for CIN-only columns rather than `-` (avoiding accidental `'-` artifacts).
- **Raw Input Export Cap:** Raw inputs are capped at `512` characters + `... [truncated]` **before** formula neutralization, preventing oversized cell payloads.
- **Verified Tests:** `EXP-01..EXP-05` in `batchAndExport.test.ts` and NBSP/whitespace tests in `productionReadiness.test.ts` all pass.

---

## 4. Browser-Side Security Audit

- **Zero External Network Calls:** Verified `index.html`, `src/`, and `dist/` contain zero external font links, analytics beacons, CDN scripts, or `fetch`/`XMLHttpRequest`/`WebSocket` calls.
- **External Links:** No live external `<a href>` links exist in the rendered UI (`mca.gov.in` is referenced as plain text), avoiding reverse-tabnabbing (`target="_blank"` without `noopener noreferrer`).
- **Clipboard Handling (`CopyButton.tsx`):** Uses `navigator.clipboard.writeText` exclusively inside explicit user click handlers; gracefully catches missing API or permission denial and surfaces an accessible `role="alert"` fallback without throwing unhandled promise rejections.
- **Download Handling (`browserDownload.ts`):** Uses local `Blob` + `URL.createObjectURL` with `anchor.rel = 'noopener'` and deferred `URL.revokeObjectURL` (`1000ms` timeout) to prevent cross-browser download races while avoiding permanent Blob memory retention.
- **Prototype Pollution Hardening (`PROD-05`):** Updated `lookupJurisdiction`, `lookupCompanyType`, and `lookupNic2008` to check `Object.hasOwn(map, code)`, verified against `__proto__`, `constructor`, `toString`, `valueOf`, and `hasOwnProperty`.
- **ReDoS & Resource Exhaustion Controls:**
  - Pre-split UTF-8 byte cap: `262,144` bytes (`256 KiB`) — rejects complete oversized batches before regex/delimiter splitting.
  - Per-token cap: `256` characters checked before normalization regexes.
  - All regex patterns are anchored and non-backtracking (`O(n)` linear time).
  - Batch entry cap: `2,000` entries with `250`-row cooperative event-loop chunking (`>500` rows) and `AbortSignal` cancellation.

---

## 5. Dependency Vulnerability Audit (`npm audit`)

Executed directly on this workspace:

1. **Production Runtime Dependencies (`npm audit --omit=dev`):**
   - Scope: `react`, `react-dom` (the only two production runtime dependencies).
   - Result: **`found 0 vulnerabilities`**.
2. **Development-Only Dependencies (`npm audit`):**
   - Result: **9 advisories** (5 moderate, 2 high, 2 critical) confined **exclusively to dev-only test tooling**:
     - `vitest` / `@vitest/mocker` / `tinypool` / `@vitest/coverage-v8` / `test-exclude` / `glob` / `minimatch` (fixed in breaking major `vitest@5.1.2`).
     - `jsdom` / `parse5` (fixed in breaking major `jsdom@31.3.0`).
   - **Production Impact:** None — none of these packages are bundled into `dist/` or shipped to end users.
   - **Recommended Follow-Up:** Schedule a dedicated dev-dependency upgrade PR to `vitest@5` and `jsdom@31` after deployment.

---

## 6. Configured Vercel HTTP Security Headers

Because `frame-ancestors` and several security directives are ignored inside `<meta http-equiv="Content-Security-Policy">`, all production headers are configured in [vercel.json](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/vercel.json):

```text
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
Strict-Transport-Security: max-age=31536000; includeSubDomains
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
```

Full deployment details are provided in [docs/deployment-guide.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/deployment-guide.md).
