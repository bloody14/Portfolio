# GitHub Pages Backup Deployment Guide (Independent ₹0 Fallback)

**Role:** Independent zero-cost static backup host (`https://bloody14.github.io/Portfolio/`) via `.github/workflows/deploy-github-pages.yml`. Kept completely separate from `deploy-aws.yml` and Cloudflare Pages.

## 1. Build Settings & Base-Path Adaptation
- **Workflow:** [.github/workflows/deploy-github-pages.yml](file:///C:/dev/portfolio/.github/workflows/deploy-github-pages.yml)
- **Trigger:** Manual `workflow_dispatch` (default) or `push` on `main` ONLY when Repository Variable `GITHUB_PAGES_ENABLED == 'true'`.
- **Base Path:** Automatically sets `PORTFOLIO_BASE_PATH` from `actions/configure-pages` (e.g. `/Portfolio/` on project pages, or `/` if using a root custom domain).
  - `vite.config.ts` sets `base: PORTFOLIO_BASE_PATH` and rewrites `@fontsource`/local `/fonts/*.woff2` CSS URLs cleanly.
  - `scripts/prerender-ssg.ts` and `src/lib/urlSafety.ts` (`resolveAppAssetUrl`, `withAppBasePath`, `stripAppBasePath`) prefix all `<script>`, CSS, font, image, `/resume.pdf`, and browser History routes cleanly under `/Portfolio/`.
- **Output Directory:** `dist` (uploaded via `actions/upload-pages-artifact` and deployed via `actions/deploy-pages`).
- **Jekyll Bypass:** [public/.nojekyll](file:///C:/dev/portfolio/public/.nojekyll) prevents GitHub Jekyll from ignoring dot/underscore paths or altering static HTML.

## 2. Manual Enablement Procedure (When Ready)
1. In GitHub repository `bloody14/Portfolio` -> **Settings -> Pages**, set **Source** to **GitHub Actions**.
2. Go to **Actions -> Deploy Backup to GitHub Pages -> Run workflow** on `main` (or set Repository Variable `GITHUB_PAGES_ENABLED=true` to auto-sync backups on `main` pushes).
3. Wait for the workflow to complete and verify the emitted `https://bloody14.github.io/Portfolio/` URL.

## 3. Limitations & Differences vs Cloudflare Pages
- **CSP / Custom HTTP Headers:** GitHub Pages ignores Cloudflare's `_headers` file (`public/_headers` is harmlessly skipped). Browser caching & security headers follow GitHub Pages platform defaults rather than custom `_headers` directives.
- **Trailing Slash on Nested SSG Directories:** Direct visits to `/Portfolio/projects` automatically receive a platform `301` redirect to `/Portfolio/projects/`, which then serves `dist/projects/index.html` (`200 OK`).
- **Unknown Routes / Refresh Fallback:** Non-existent paths serve `dist/404.html` with HTTP `404`.
- **Free Limits:** Soft `1 GB` site artifact size limit, `100 GB/month` soft bandwidth, `10 builds/hour` on public repositories (`₹0`).

## 4. Rollback & Verification
- **Verify:** Open `https://bloody14.github.io/Portfolio/`, `/Portfolio/projects/`, `/Portfolio/labs/rag/`, verify fonts/images/AssetFlow screenshots load, test `/Portfolio/resume.pdf` download, test `Ask AI`, and refresh nested routes.
- **Rollback:** Re-run **Deploy Backup to GitHub Pages** via `workflow_dispatch` on an earlier Git commit/tag or disable `GITHUB_PAGES_ENABLED`.
