# Security Architecture — Personal Developer OS

> **Security Philosophy:** Static websites still face real client-side risks (DOM XSS, Markdown/SVG injection, storage tampering, supply-chain compromise, and CSP misconfiguration). Enforce defense-in-depth across client inputs, headers, and build artifacts in Releases 1–4, and strict server-side controls if Phase 7+ introduces an isolated backend.

---

## 1. Security Boundaries Overview

```mermaid
flowchart TD
    Untrusted["Untrusted Inputs (URL Params, Terminal, Lab JSON, Storage)"] --> Validation["Client Boundary (TS Allowlists, safeJsonParse, BiDi Strip)"]
    Validation --> SafeDOM["Escaped React DOM (Zero dangerouslySetInnerHTML, Zero raw HTML MD)"]
    Validation --> LinkGuard["sanitizeExternalUrl (https/mailto only, No userinfo, noopener)"]

    VerifiedData["Build-Time Verified Content (0 Drafts, Scrubbed PDF, JSX SVGs)"] --> EdgeHeaders["Edge CDN Headers (script-src 'self', object-src 'none', frame-ancestors 'none')"]

    EdgeHeaders -. "Phase 7 Only (If Approved)" .-> ServerBoundary["FastAPI Trust Boundary (Exact CORS, Trusted-IP Rate Limit, Extra=Forbid)"]
    ServerBoundary -.-> PrivateSecrets["Cloud Secret Manager + Isolated RO DB / Signed Corpus"]
```

---

## 2. Frontend & Static Hosting Controls (Releases 1–4)

### 2.1 Strict Content Security Policy (CSP) & Isolation Headers
*(Synced identically across [CLOUD_ARCHITECTURE.md](./CLOUD_ARCHITECTURE.md) [CloudFront ResponseHeadersPolicy / GCP ALB `customResponseHeaders`], [DOCKER_ARCHITECTURE.md](./DOCKER_ARCHITECTURE.md) Nginx CI parity, and [DEPLOYMENT_ARCHITECTURE.md](./DEPLOYMENT_ARCHITECTURE.md)—HTML Resume removes PDF `<iframe>`/`pdf.js` plugins.)*
```text
Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; frame-src https://open.spotify.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests
Strict-Transport-Security: max-age=31536000
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
```
- **Build-Output HTML & Asset CSP Controls (7 Separate Invariants — Never Equating `assetsInlineLimit: 0` with Inline-Script Safety):**
  1. *Base64 Asset Inlining:* Vite `build.assetsInlineLimit: 0` applies strictly to imported images/fonts/SVG assets (preventing `data:` URIs under `img-src 'self'`/`font-src 'self'`); it does **not** guarantee zero inline `<script>` tags.
  2. *Inline JavaScript:* Zero inline `<script>` elements (or `<script>` without `src`) permitted in any emitted `dist/**/*.html`.
  3. *Inline Event Handlers:* Zero `on*` DOM attributes (`onload`, `onerror`, `onclick`, etc.) permitted in generated HTML.
  4. *Inline CSS:* Zero `<style>` blocks permitted in generated HTML (`style-src 'self'`); only Motion runtime `transform`/`opacity` inline attributes run under explicit `style-src-attr 'unsafe-inline'`.
  5. *External JS References:* All `<script src>` attributes must resolve to relative same-origin `/assets/*.js` chunks listed in `manifest.json` (`script-src 'self'`).
  6. *Module Preload (`build.modulePreload`):* Configure `modulePreload: { polyfill: false }` (native `<link rel="modulepreload">` is universally supported at `ADR-013` floor) so Vite never injects inline modulepreload polyfill `<script>` blocks, while filtering `resolveDependencies` against eager Studio preloads on `/`.
  7. *HTML AST Validator & Runtime Proof:* `scripts/verify-csp-html.ts` parses every `dist/**/*.html` with an HTML5/DOM parser (`parse5` or `htmlparser2`—never brittle regex alone) to fail unauthorized inline scripts, styles, handlers, or URIs at build time, paired with Playwright `securitypolicyviolation` checks against served Docker/Nginx parity `dist/` (`SEC-09`).
- **Motion `style-src-attr` Validation:** Supported across Chrome 75+, Firefox 108+, and Safari 15.4+. Use `LazyMotion` (`domAnimation` only) so Playwright verifies zero `style-src-elem` `<style>` violations on production `dist/`.
- **Subresource Integrity (SRI):** Emit SRI hashes (`integrity="sha384-..."`) on static bundle assets via build plugin; prohibit external third-party runtime JS beacons in V1.

### 2.2 XSS, SVG, Markdown & Open Redirect Defenses
- **Zero Unsafe Sinks:** ESLint bans `dangerouslySetInnerHTML`, `innerHTML`, `document.write`, `eval`, `Function`, `setTimeout/Interval` strings, and prototype-unsafe bracket indexing `obj[input]`.
- **SVG Security (CWE-79):** All icons and diagrams compile at build time into reviewed React JSX components (no runtime Mermaid rendering). CI static scans reject `<script`, `<foreignObject`, `on*=`, and `javascript:` in any `.svg` asset.
- **Markdown / MDX Ban:** Runtime MDX compilation and `rehype-raw` are strictly banned. Any Markdown renderer enforces `allowedElements` excluding `<img>`, `<iframe>`, `<svg>`, `<script>`, and applies `sanitizeExternalUrl` on every link.
- **Open Redirect & Link Hygiene (CWE-601):** No `?redirect=` or `?next=` URL navigation exists. `sanitizeExternalUrl(raw)` validates `new URL(raw)` (`https:` or `mailto:` only), rejects `url.username || url.password` and control characters, and `<ExternalLink>` enforces `rel="noopener noreferrer"`.

### 2.3 Client Inputs, Storage & Prototype Pollution (CWE-1321)
- **URL Params:** Validated via pure TS enum/slug sets (`^[a-z0-9]+(?:-[a-z0-9]+)*$`) without shipping Zod into the initial shell bundle; `history.replaceState` debounced (`>= 250ms`) inside `try/catch`.
- **Studio Inputs (RAG Chunker & Agent Tool Sandbox):** `MAX_LAB_INPUT_CHARS = 5,000`; strip C0/C1 control chars and BiDi overrides (`U+202A–U+202E`, `U+2066–U+2069`). Interactive JSON inputs parse through `safeJsonParse(raw, 5000)` rejecting nesting `depth > 20` and stripping `__proto__`, `constructor`, and `prototype`.
- **Browser Storage (`localStorage`):** `MAX_STORAGE_BYTES = 2048`; strip prototype keys and fall back cleanly to defaults inside `try/catch`. **Explicit Policy:** Never store auth tokens, session JWTs, or PII in `localStorage`/`sessionStorage`.

### 2.4 Simulated Terminal Security (`portfolio-sh`)
- Frozen `Map` allowlist registry (no `eval`, `Function`, `child_process`, filesystem/network calls, command chaining, or environment access).
- Hard bounds: `MAX_TERMINAL_INPUT_CHARS = 256`, `MAX_HISTORY_ENTRIES = 50`, `MAX_OUTPUT_LINES = 200`, `MAX_LINE_CHARS = 1000`.
- Reject shell metacharacters (`;`, `&&`, `||`, `|`, `` ` ``, `$(`, `>`, `<`, `\`, `$VAR`, `%VAR%`) cleanly as invalid syntax; strip ANSI escapes (`\x1b`), control chars, and BiDi overrides before rendering escaped React text.

### 2.5 Supply Chain, Secrets & Resume File Hygiene
- Pinned `pnpm` (`pnpm/setup` on Node 26+ + `--frozen-lockfile`), SHA-pinned GitHub Actions (`permissions: {}`, `persist-credentials: false`), `osv-scanner` / `trivy fs`, `gitleaks` (`fetch-depth: 0` + `.gitleaks.toml`), CycloneDX SBOM, and bundle checks banning `VITE_`/`KEY`/`TOKEN` secrets or unverified drafts in `dist/`. *(See [SECRETS_AND_IDENTITY_MANAGEMENT.md](./SECRETS_AND_IDENTITY_MANAGEMENT.md) & [INFRASTRUCTURE_SECURITY.md](./INFRASTRUCTURE_SECURITY.md).)*
- `public/docs/resume.pdf` undergoes pre-commit PII/EXIF scrub and PDF audit confirming zero embedded `/JavaScript` or `/Launch` actions.

---

## 3. Future Phase 7 Backend Security Controls (Conditional)

If an isolated FastAPI backend is explicitly approved in Phase 7:
- **SQL & NoSQL Injection (CWE-89 / CWE-943):** 100% parameterized ORM bindings (SQLAlchemy 2.0 / `asyncpg`). Any live **Text-to-SQL** sandbox parses queries with `sqlglot` AST allowing single `SELECT` over allowlisted synthetic tables only, banning `;`, comments, `pg_catalog`, `information_schema`, `pg_sleep`, `COPY`, running in an isolated **read-only DB** (`default_transaction_read_only=on`, `statement_timeout=1500ms`, `LIMIT 100`). Any JSON/NoSQL filter DTOs reject `$`-prefixed keys.
- **Auth, IDOR, Mass Assignment & CSRF:** Ban `localStorage` tokens; use `HttpOnly; Secure; SameSite=Strict/Lax` cookies + CSRF synchronizer tokens (or short-lived in-memory access tokens) + pinned asymmetric JWT (`EdDSA`/`RS256`). Separate Input/ORM/Output Pydantic DTOs (`extra="forbid"`, never `**payload` unpack). Server DB queries enforce `owner_id == current_user.id`. Exact string-matched `Origin` CORS allowlist (never `*.cloudfront.net` / `*.run.app` / `*`) + `415` on non-JSON `Content-Type`.
- **SSRF, Path Traversal, Command Injection & Uploads:** Deny outbound requests to RFC1918, loopback, link-local, and `169.254.169.254`; validate slugs `^[a-z0-9-]+$` with `.is_relative_to()`; ban `shell=True`, `pickle`, `yaml.load` via `bandit`/`ruff`; any future upload requires magic-byte validation, size cap, UUID names, and separate sandboxed storage (`Content-Disposition: attachment`).
- **Contact, DB Roles, Backups & Kill Switches:** Strip `\r`/`\n` email headers, verify single-use Turnstile, enforce trusted-proxy client IP extraction (rightmost ALB/CloudFront or Cloud Run `X-Forwarded-For`), separate RO vs DML DB roles over `verify-full` TLS, maintain encrypted automated snapshots + restore drills, sanitize `\r`/`\n`/ANSI in structured logs, and provide `COPILOT_ENABLED` / `CONTACT_ENABLED` kill switches.
