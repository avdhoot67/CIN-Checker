# FileSure CIN & LLPIN Checker — Hosting Platform Decision (Revised)

**Current Decision:** **Vercel Hobby** (Free Personal / Non-Commercial Static Deployment)  
**Supersedes:** Previous Cloudflare Pages recommendation (which assumed commercial hosting on `filesure.in`).  
**Project Context:** Independent college/portfolio project — not affiliated with any external FileSure company, with no custom domain (`filesure.in`), no external DNS changes, and no commercial hosting requirement.

---

## 1. Why the Hosting Decision Changed

The earlier hosting review preferred Cloudflare Pages primarily because Vercel's Hobby tier prohibits commercial business deployments. Because this project is an **independent non-commercial academic/portfolio showcase** deployed on a free `*.vercel.app` URL:

1. **Vercel Hobby** is explicitly permitted and purpose-built for personal, non-commercial, and portfolio web apps.
2. **Zero-Friction GitHub + Vite Integration:** Vercel auto-detects Vite projects directly from GitHub (`avdhoot67/CIN-Checker`), runs `npm run build` → `dist/`, provides automatic HTTPS (`*.vercel.app`), generates per-branch preview URLs, and supports instant one-click rollbacks.
3. **Single Declarative Config (`vercel.json`):** Consolidates build settings, SPA fallback rewrites, HTTP security headers (CSP, HSTS, COOP, CORP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`), and asset caching rules in one version-controlled root file.
4. **No Extra Accounts or DNS Setup:** Avoids setting up Cloudflare accounts or external DNS records while delivering global CDN caching and strict edge security headers.

---

## 2. Updated Platform Comparison Matrix (Non-Commercial Portfolio Context)

| Criterion | Vercel Hobby (Selected) | Cloudflare Pages | Netlify Free |
| :--- | :--- | :--- | :--- |
| **Personal / Portfolio Free Tier** | Free for personal/non-commercial projects (`*.vercel.app`, automatic HTTPS, Git previews). | Free with unlimited static bandwidth. | Free with monthly bandwidth/build-minute quotas. |
| **Vite + GitHub Setup** | Native Vite preset; fastest GitHub import and preview workflow. | Fast GitHub import; requires manual framework preset selection. | Good GitHub import; standard build setup. |
| **SPA Routing & Custom Headers** | Single `vercel.json` defines `rewrites` + full HTTP `headers` (`CSP`, `HSTS`, `COOP`, `CORP`, `Cache-Control`). | Native SPA fallback + `public/_headers`. | `_redirects` + `_headers` or `netlify.toml`. |
| **Automatic HTTPS & Preview URLs** | Automatic TLS on `https://<project>.vercel.app` and unique per-PR/branch preview URLs. | Automatic TLS on `*.pages.dev`. | Automatic TLS on `*.netlify.app`. |
| **Rollback Capabilities** | Instant one-click rollback to any immutable deployment in Vercel Dashboard. | Instant one-click rollback. | Instant one-click rollback. |

---

## 3. Configuration Cleanliness

- Created [vercel.json](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/vercel.json) as the sole hosting configuration.
- Removed Cloudflare-specific `public/_headers` so no conflicting hosting files exist in the repository or in `dist/`.
- Preserved [.nvmrc](file:///c:/Users/Avdhoot%20Shinde/2024/WebDev/CIN%20Checker/.nvmrc) (`22`) and `package.json` `"engines": { "node": ">=20.19.0" }` for deterministic Node 22 LTS builds on Vercel.
