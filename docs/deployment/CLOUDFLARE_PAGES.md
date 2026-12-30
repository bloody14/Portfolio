# Cloudflare Pages Deployment Guide (Primary Permanent ₹0 Hosting)

**Role:** Primary permanent static hosting platform on the free `*.pages.dev` subdomain (`₹0/month`, no credit card required).

## 1. Build Settings (Cloudflare Pages Dashboard)
Connect GitHub repository `bloody14/Portfolio` (`main` branch):
- **Framework preset:** `None` (or Vite)
- **Build command:** `pnpm install --frozen-lockfile && pnpm run build` *(or `pnpm run build` if Cloudflare runs `pnpm install` from lockfile automatically)*
- **Build output directory:** `dist`
- **Root directory:** `/` (repository root)
- **Environment variables:**
  - `NODE_VERSION` = `26` *(or match `.node-version`)*
  - `PORTFOLIO_BASE_PATH` = `/` *(optional; defaults to `/`; leave unset for Cloudflare Pages)*
  - Keep `VITE_ASSISTANT_API_PATH` **unset** so the AI Portfolio Assistant runs in zero-cost Local Deterministic RAG mode.

## 2. How Routing, Security Headers, and Caching Work Without Workers
- **Extensionless SSG Routes:** `scripts/prerender-ssg.ts` generates physical HTML directories for every canonical route:
  `dist/index.html`, `dist/about/index.html`, `dist/projects/index.html`, `dist/resume/index.html`, `dist/terminal/index.html`, `dist/labs/backend/index.html`, `dist/labs/rag/index.html`, `dist/labs/agents-mcp/index.html`, `dist/labs/llm/index.html`, `dist/personal/index.html`.
  Visiting `/projects` or `/labs/rag` and refreshing directly loads the pre-rendered SRI HTML page natively.
- **404 Handling:** Cloudflare Pages automatically serves `dist/404.html` with HTTP status `404` when a path does not exist (no SPA `_redirects` file is added, so missing `/assets/*.js` or `/images/*.jpg` requests return proper `404` rather than HTML `200`).
- **Security Headers & Cache Control ([public/_headers](file:///C:/dev/portfolio/public/_headers)):** Vite copies `public/_headers` to `dist/_headers`, enforcing `Content-Security-Policy` (`connect-src 'self'`, `frame-src https://open.spotify.com`), `X-Frame-Options: DENY`, `nosniff`, COOP, CORP, immutable caching for `/assets/*` and `/fonts/*`, `max-age=86400` for `/images/*`, and `must-revalidate` for HTML and `/resume.pdf`.
- **Zero Workers / Zero Functions:** No Cloudflare Workers or Pages Functions are used or billed.

## 3. Custom Domain & Free Plan Limits
- **Domain:** Not required. Default `https://<project>.pages.dev` provides HTTPS automatically at `₹0`.
- **Free Plan Limits (Verify current Cloudflare Pages documentation before heavy scaling):** Unlimited static bandwidth and requests; 1 concurrent build; 500 builds/month.

## 4. Rollback & Verification Steps
- **Verify after deploy:**
  1. Load `https://<project>.pages.dev/`, `/projects`, `/labs/rag`, and press browser Refresh on nested paths.
  2. Download `/resume.pdf` inside Resume & Achievements.
  3. Inspect Response Headers (`Content-Security-Policy`, `X-Frame-Options: DENY`, `Cache-Control: immutable` on `/assets/*.js`).
  4. Ask questions in `Ask AI Guide` (verify offline Local RAG works cleanly with zero network errors).
  5. Visit `/missing-route-check` -> verify custom 404 UI returns HTTP `404`.
- **Rollback:** Open **Cloudflare Dashboard -> Pages -> Deployments**, choose any previous successful deployment, and click **Rollback to this deployment** (instant edge revert, zero rebuild needed).

## 5. Moving to Another Provider
Because `dist/` is plain static HTML/CSS/JS/PDF/images with zero vendor lock-in, re-deploying the exact `dist` output to GitHub Pages, AWS S3+CloudFront, or any static web server requires zero code changes.
