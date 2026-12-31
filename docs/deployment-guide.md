# FileSure CIN & LLPIN Checker — Vercel Deployment Guide

**Hosting Platform:** Vercel Hobby (Free Personal / Non-Commercial Tier)  
**Application Type:** 100% Client-Side Static SPA (React 19 + TypeScript + Vite 6)  
**Backend / Database / Env Vars:** None required.  
**Target URL Format:** `https://<project-name>.vercel.app` (no custom domain or DNS setup required).

---

## 1. Build & Runtime Specification

| Setting | Value |
| :--- | :--- |
| **Framework Preset** | `Vite` (configured in `vercel.json`) |
| **Node.js Version** | Node `22.x` LTS (pinned via `.nvmrc` and `engines.node: >=20.19.0`; locally verified on Node `v24.24.0` / npm `11.21.3`) |
| **Install Command** | `npm ci` (or Vercel default `npm install` using `package-lock.json`) |
| **Build Command** | `npm run build` (`tsc -b && vite build`) |
| **Output Directory** | `dist` |
| **Root Directory** | `./` (repository root) |
| **Environment Variables** | None required |

### Static Assets Emitted to `dist/`

- `dist/index.html` — Entry HTML with SVG favicon, Open Graph/Twitter metadata, `theme-color`, and `<noscript>` fallback.
- `dist/favicon.svg` — Local zero-dependency SVG icon.
- `dist/robots.txt` — Search indexing policy.
- `dist/assets/index-*.css` — Hashed design-system stylesheet (`6.21 kB` gzip).
- `dist/assets/index-*.js` — Application code and pure validation engine (`26.19 kB` gzip; zero `fetch`/`XHR`/`WebSocket`).
- `dist/assets/nic-2008-data-*.js` — Static MoSPI NIC-2008 catalog (`37.29 kB` gzip).
- `dist/assets/react-vendor-*.js` — React 19 + ReactDOM vendor chunk (`69.17 kB` gzip).

---

## 2. Vercel Configuration (`vercel.json`)

All routing, caching, and HTTP security headers are version-controlled in [vercel.json](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/vercel.json):

- **SPA Fallback Rewrite:** `/(.*)` → `/index.html` (Vercel serves existing static files in `dist/` first, then rewrites client routes to `/index.html` with `200 OK`).
- **Global Security Headers (`/(.*)`):**
  - `Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: no-referrer`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()`
  - `Strict-Transport-Security: max-age=31536000; includeSubDomains`
  - `Cross-Origin-Opener-Policy: same-origin`
  - `Cross-Origin-Resource-Policy: same-origin`
- **Caching Rules:**
  - `/assets/(.*)` → `Cache-Control: public, max-age=31536000, immutable`
  - `/` and `/index.html` → `Cache-Control: no-cache`

---

## 3. Step-by-Step Manual Deployment via Vercel Dashboard

> **Approval Boundary:** No commits have been pushed and no Vercel account has been connected automatically. Follow these steps when you are ready to deploy.

### Step 1 — Commit and Push to GitHub

1. Review your local workspace (`git status`).
2. Create an initial commit and push to your GitHub repository (`https://github.com/avdhoot67/CIN-Checker.git`):
   ```bash
   git add .
   git commit -m "Initial release: FileSure CIN & LLPIN Checker v1.0.0"
   git push -u origin main
   ```

### Step 2 — Vercel Account Setup & GitHub Connection

1. Visit https://vercel.com and sign in (or create a free **Hobby** personal account) using **Continue with GitHub**.
2. Grant Vercel read access to the `avdhoot67/CIN-Checker` repository when prompted.

### Step 3 — Import & Configure Project

1. In the Vercel Dashboard, click **Add New…** → **Project**.
2. Select **`avdhoot67/CIN-Checker`** and click **Import**.
3. Verify the auto-detected settings (matched by `vercel.json`):
   - **Project Name:** e.g. `filesure-cin-checker` (determines `https://filesure-cin-checker.vercel.app`)
   - **Framework Preset:** `Vite`
   - **Root Directory:** `./`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Environment Variables:** leave empty (none required)
4. Click **Deploy**.

### Step 4 — Verify Deployment & Preview URL

1. Wait ~30–60 seconds for Vercel to install dependencies, run `tsc -b && vite build`, and publish `dist/`.
2. Open the generated `https://<project-name>.vercel.app` URL (or branch preview URL `https://<project-name>-git-<branch>-<scope>.vercel.app`).
3. Execute the 16-point smoke checklist in [docs/preview-deployment-checklist.md](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/docs/preview-deployment-checklist.md).

---

## 4. Rollback Procedure

Vercel stores every deployment as an immutable snapshot:
1. Open your project in the Vercel Dashboard → **Deployments**.
2. Locate the last known-good deployment row.
3. Click the **`⋯`** menu → **Instant Rollback** (or **Promote to Production**).
4. Because `/` and `/index.html` are served with `Cache-Control: no-cache`, visitors receive the rolled-back bundle immediately on next refresh.

---

## 5. Vercel Hobby Free-Tier Limitations (Relevant to This Project)

- **Non-Commercial Use Only:** Vercel Hobby is strictly for personal, educational, and portfolio projects (appropriate for this independent project).
- **Bandwidth & Requests:** Subject to Vercel Hobby monthly Fast Data Transfer / Fast Origin Transfer quotas — well above expected portfolio traffic for a `~140 kB` gzipped static app with zero backend API calls.
- **No Team Seats / Protected Previews:** Single personal owner account; preview URLs are publicly accessible unless upgraded to Pro.
- **Daily Deployment & Build Limits:** Standard Hobby rate limits on daily deployments and concurrent builds (1 concurrent build at a time).
