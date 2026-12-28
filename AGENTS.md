# Project Rules — Personal Developer OS

## Scope & Execution Boundaries
- Active engineering workspace is this repository root (`C:/dev/portfolio`). Never modify any ancestor `.git` repository or unrelated OneDrive archival files.
- Releases 1–4 are static-first frontend only (no separate backend server, database, Redis, or private API keys in Release 1).
- Never run unrequested cloud provisioning, domain purchases, AWS/GitHub pushes, or destructive deletes.
- Never install dependencies using Corepack (removed in Node 25/26). Use `pnpm@12.31.0` with `pnpm-workspace.yaml` governance (`saveExact: true`, `strictPeerDependencies: true`, `autoInstallPeers: false`, `minimumReleaseAge: 10080`, `allowBuilds`).
- Never commit secrets, `.env*` (except `.env.example`), keys, `*.tfstate*`, or unverified PII.

## Approved Architecture & Design Invariants
- **Stack (`ADR-001`..`ADR-015`):** Vite 8 + React 19 SSG (`entry-server.tsx` `renderToString` + `entry-client.tsx` `await preloadRouteComponent` -> `hydrateRoot`, `{ identifierPrefix: 'os-' }`, `0` cold-route `<Suspense>` fallbacks) + Tailwind CSS 4 (`@theme`) + Motion 15 (`LazyMotion` `domAnimation`, dynamic `reducedMotion`) + Zustand 5 + AWS (`S3 + CloudFront + ACM + Route 53`).
- **Visual Direction (Preserve Strictly):** Warm Tactile Workstation (`Retro + Modern Hybrid`) with exact palette tokens (`docs/DESIGN_SYSTEM.md`), window manager (`SE` resize grip `>= 1024px`, wrapper split `translate3d`, stable JSX key order), floating dock, `< 768px` Mobile OS shell, self-hosted Latin `.woff2` fonts (`Plus Jakarta Sans` + `IBM Plex Mono`), and the simulated `portfolio-sh` terminal preserved (`docs/FEATURE_SPECIFICATION.md`).
- **TypeScript (`ADR-015`):** Pin `typescript@npm:@typescript/typescript6@6.0.2`; invoke `pnpm exec tsc6 --noEmit` (never assume bare `tsc` exists).
- **Browser Target & CSP (`ADR-013`):** Explicit `build.target: ['chrome111', 'edge111', 'firefox128', 'safari16.4']` (`cssTarget` inherits), `assetsInlineLimit: 0` (asset `data:` suppression only), `build.modulePreload: { polyfill: false }`, `sha384` SRI computed by `prerender-ssg.ts` from manifest assets, and mandatory HTML5 AST check (`scripts/verify-csp-html.ts` via `parse5`/`htmlparser2`).
- **Architecture Isolation:** `src/os/` must never import `src/apps/`; ban `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `Function`, `rehype-raw`, PDF `<iframe`>/`pdf.js`, and `VITE_*` secrets.

## Verified Portfolio Content Rules
- Governed project sequence: (1) `Personal Developer OS`, (2) `AssetFlow AI` (primary group project), (3) `SIH Next Route` (SIH project & achievement), (4) internal reserved slot in `src/data/drafts/` for a future measurable AI engineering project (`Text-to-SQL` deferred for later consideration).
- Never invent project metrics, achievements, links, or solo vs. team contributions. Never import `src/data/drafts/` or leak `draft`/`pending_verification` items into `dist/`.
