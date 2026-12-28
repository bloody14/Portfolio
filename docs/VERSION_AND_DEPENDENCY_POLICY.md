# Version & Dependency Compatibility Policy — Personal Developer OS

> **Verification Basis:** Runtime and package targets below were checked against official late-2026 Node.js, Python, npm, and PyPI release tracks. **Architecture-time target status:** Until `package.json`, `pnpm-lock.yaml`, `uv.lock`, `.terraform.lock.hcl`, and real `@sha256` container digests exist on disk, reproducibility is **not yet achieved** (`NOT RUN - Phase 0`).

---

## 1. Verified Runtime & Package Compatibility Matrix *(5-Tier Status Classification)*

*(Classification legend: **`Exact version verified`** [CLI/runtime baseline checked against registry docs] | **`Major/minor version range`** [locked to exact patch at initialization] | **`Placeholder`** [non-functional marker requiring verified 64-hex digest] | **`Deferred dependency`** [Phase 7+ only] | **`User decision required`** [owner gate].)*

| Layer | Runtime / Package | Target Version | Governance Classification | Pinning, Executable & Compatibility Notes |
| --- | --- | --- | --- | --- |
| **Node.js** | `node` | **`26.x` Active LTS** *(EOL Apr 2029)* | `Major/minor version range` | Pin exact `26.y.z` in `.node-version` + `package.json#engines` at Task 01. **Critical:** Corepack is removed in Node 25/26; CI uses `pnpm/setup` (`v1`). |
| **Package Manager** | `pnpm` *(vs `npm`)* | **`12.31.0`** | `Exact version verified` *(Pending lock)* | Exact `package.json#packageManager: "pnpm@12.31.0"`; strict `.npmrc` (`strict-peer-dependencies=true`, `auto-install-peers=false`). |
| **UI Library** | `react`, `react-dom` | **`19.3.1`** | `Exact version verified` *(Pending lock)* | Base UI runtime + `renderToString`/`hydrateRoot` SSG (`{ identifierPrefix: 'os-' }`). |
| **Build & SSG Bundler** | `vite`, `@vitejs/plugin-react` | **`8.4.6`**, **`6.4.0`** | `Exact version verified` *(Pending lock)* | `User decision required` (`ADR-001`). Explicit `build.target: ['chrome111', 'edge111', 'firefox128', 'safari16.4']` (`build.cssTarget` inherits automatically under Lightning CSS, overriding Vite 8's `'baseline-widely-available'` Firefox `114` default), `assetsInlineLimit: 0`, `modulePreload: { polyfill: false }`. |
| **TypeScript & Linting Bridge** | `typescript@npm:@typescript/typescript6` | **`6.0.2`** | `Exact version verified` *(Pending lock)* | **Option A (`ADR-015`, Recommended):** Must be installed via `typescript@npm:@typescript/typescript6@6.0.2` (never un-aliased) so `typescript-eslint@8.77.0` (`<6.1.0` peer bound) and VS Code `typescript.tsdk` (`node_modules/typescript/lib`) resolve `node_modules/typescript` cleanly while pnpm links `.bin/tsc6` (NOT `tsc`). Run **`pnpm exec tsc6 --noEmit`** (`"typecheck": "tsc6 --noEmit"`). |
| **Styling** | `tailwindcss`, `@tailwindcss/vite` | **`4.3.5`** | `Exact version verified` *(Pending lock)* | Requires `>= 4.2.2` for Vite 8. **Browser Floor (`ADR-013`):** `Chrome/Edge >= 111`, `Firefox >= 128`, `Safari/iOS >= 16.4` (`@property`, `color-mix()`). |
| **Animation & State** | `motion`, `zustand`, `zod` | **`15.0.3`**, **`5.1.1`**, **`4.6.7`** | `Exact version verified` *(Pending lock)* | `LazyMotion` (`domAnimation`); `zod` banned from initial shell (`ADR-003`). |
| **Linting & AST HTML** | `eslint`, `typescript-eslint`, `eslint-plugin-react-hooks`, `parse5` | **`10.17.0`**, **`8.77.0`**, **`7.x`**, **`7.x` / `8.x`** | `Exact version verified` / `Major/minor version range` | Pin exact patches at Task 01; `parse5`/`htmlparser2` enforces build-time HTML AST CSP gate ([SECURITY_ARCHITECTURE.md](./SECURITY_ARCHITECTURE.md)). Verify ESLint `10` hooks peer on install. |
| **Test & A11y Tooling** | `vitest`, `@testing-library/react`, `@testing-library/dom`, `jsdom`, `playwright`, `@axe-core/playwright` | **`5.1.2`**, **`16.3.3`**, **`10.4.2`**, **`31.3.0`**, **`1.66.1`**, **`4.14.1`** | `Exact version verified` *(Pending lock)* | `vitest@5.1.2` matches Vite 8; Playwright tests execute against served Docker/Nginx parity `dist/`. |
| **Docker Base Images** | Node / Nginx / Python / `uv` | `node:26-trixie-slim`, `nginxinc/nginx-unprivileged:1.27-alpine`, `python:3.14-slim-trixie`, `uv:0.14.0` (`@sha256:REPLACE_WITH_VERIFIED_SHA256`) | **`Placeholder`** *(Digests MUST be resolved pre-build)* | **`REPLACE_WITH_VERIFIED_SHA256` strings are placeholders only.** Real 64-hex digests must be verified via `docker buildx imagetools inspect` + Trivy scan before image builds are accepted. Never mix `distroless/python3-debian13` (`3.13`) with a Python `3.14` `.venv`. |
| **Python & FastAPI *(Phase 7)*** | `python`, `uv`, `fastapi`, `pydantic`, `uvicorn`, `ruff`, `bandit` | **Python `3.14.x`** (EOL Oct 2030), `uv` **`0.14.0`**, FastAPI **`0.168.5+`**, Pydantic **`2.14.4`**, Uvicorn **`0.58.0`**, Ruff **`0.17.8`**, Bandit **`1.9.4`** | **`Deferred dependency`** | Zero Python/backend installation in Releases 1–4. If Phase 7 is approved, commit `.python-version` + hash-pinned `uv.lock`. |
| **IaC *(Where Used)*** | `terraform` | **`1.16.x`** (`>= 1.11`) | `Major/minor version range` / `User decision required` | `.terraform-version` + `.terraform.lock.hcl` (AWS S3 `use_lockfile = true` / GCP GCS); cloud provider awaits `ADR-012`. |

---

## 2. TypeScript 6 Compatibility Package vs. Dual TS 6 / TS 7 CLI Evaluation (`ADR-015`)

| Criterion | **Option A: Aliased `typescript@npm:@typescript/typescript6` + Explicit `tsc6` CLI** *(Recommended)* | **Option B: TS 6 API (`eslint`) + TS 7 (`tsc`/`tsgo`) Side-by-Side CLI** |
| --- | --- | --- |
| **`typescript-eslint@8.77.0` Compat** | **Clean:** Uses TS 6.0.2 JS AST API (`<6.1.0` satisfied). | Works only via separate TS 6 alias/dep while adding dual resolution complexity. |
| **Vite 8 Compatibility** | **Clean:** Vite uses Oxc (compiler-agnostic). | Clean (Oxc ignores `tsc`), but adds build-vs-IDE divergence risk. |
| **Editor Support (VS Code)** | **Single Truth:** `typescript.tsdk` (`6.0.2`) matches CLI `tsc6` errors 1-to-1. | **Split Semantics:** TS 7 drops deprecated TS 6 flags/behaviors, causing green CLI vs red editor/ESLint mismatches. |
| **CI & Package Resolution** | Explicit `pnpm exec tsc6 --noEmit` (`"typecheck": "tsc6 --noEmit"`); never invokes missing bare `tsc`. Verify `pnpm exec tsc6 --version` at Task 01. | Must disambiguate `tsc` vs `tsc6` vs `tsgo` across scripts and PATH. |
| **Reproducibility & Upgrades** | Single lockfile tree (`typescript@npm:@typescript/typescript6@6.0.2`); single clean swap to TS 7 when `typescript-eslint` supports TS 7. | Locks two TypeScript major compilers & duplicate type-check rulesets prematurely. |

---

## 3. CI Verification Matrix & Ten Governance Rules

**How CI Verifies Environment, Lockfiles & Digests (Once Code Exists):**
1. **Node.js Version:** `actions/setup-node` reads `.node-version` and CI asserts major/exact match (`node -v`).
2. **Package Manager Version:** `pnpm/setup` installs exact `packageManager` (`pnpm@12.31.0`) and asserts `pnpm --version`.
3. **JS/TS Dependency Lockfile:** `pnpm install --frozen-lockfile` fails on any drift between `package.json` and `pnpm-lock.yaml` (paired with `osv-scanner` + `trivy fs`).
4. **Python Version & Lockfile *(Phase 7)*:** `uv python pin` / `.python-version` (`3.14.x`) + `uv sync --locked --no-dev` fails on unpinned lock drift.
5. **Terraform Version & Providers:** `hashicorp/setup-terraform` honors `.terraform-version` + `terraform init -lockfile=readonly`.
6. **Container Image Digests:** CI Hadolint/lint gate validates regex `@sha256:[0-9a-f]{64}` on every `FROM` / K8s `image:` and **rejects `REPLACE_WITH_VERIFIED_SHA256`**.

**Governance Rules:**
1. **Exact Version Pinning:** `.npmrc` sets `save-exact=true` alongside `.node-version`, `.python-version`, `.terraform-version`, and `packageManager`.
2. **Committed Lockfiles:** Commit `pnpm-lock.yaml`, `.terraform.lock.hcl`, and (Phase 7) `uv.lock` to Git.
3. **Architecture vs. Implementation Honesty:** Reproducibility is classified **`Pending Implementation`** until lockfiles and resolved registry digests are committed.
4. **Update Cadence & Supply-Chain Cooldown:** Dependabot / Renovate runs weekly grouped PRs with a **minimum `>= 7`-day release cooldown** (`minimumReleaseAge`).
5. **Incompatible Peer Detection:** `.npmrc` enforces `strict-peer-dependencies=true` and `auto-install-peers=false`. Any override requires an inline rationale and removal trigger.
6. **Zero Floating or Placeholder Tags in Prod:** Reject `:latest`, unpinned tags, or `REPLACE_WITH_VERIFIED_SHA256` placeholders in CI image builds/manifests.
7. **Controlled Upgrade Workflow:** Review changelogs/advisories -> inspect lockfile diff -> verify `size-limit <= 160 KB` gz, `verify-csp-html`, and browser floor impact.
8. **Pre-Upgrade Compatibility Gate:** All 13 test layers, `gitleaks`, and `osv-scanner`/`trivy` must pass before merging dependency PRs.
9. **SBOM Generation & Diff Inspection:** Generate CycloneDX JSON SBOM on every release tag and audit transitive diffs.
10. **Deprecation & EOL Policy:** Upgrade runtimes **>= 6 months prior to EOL** and patch CVEs within SLA ([INFRASTRUCTURE_SECURITY.md](./INFRASTRUCTURE_SECURITY.md)).
