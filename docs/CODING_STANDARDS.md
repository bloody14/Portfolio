# Engineering & Coding Standards — Personal Developer OS

> **Purpose:** Enforce maintainable, strict TypeScript, architectural boundary isolation, security-by-construction, and verification honesty starting in Release 1.

---

## 1. TypeScript & Static Quality Discipline

- Package & CLI Resolution (`ADR-015` / [VERSION_AND_DEPENDENCY_POLICY.md](./VERSION_AND_DEPENDENCY_POLICY.md)): Install `typescript@npm:@typescript/typescript6@6.0.2` (compatibility release for `typescript-eslint@8.77.0` `<6.1.0`) and invoke **`pnpm exec tsc6 --noEmit`** via `"typecheck": "tsc6 --noEmit"`—never assuming bare `tsc` exists on `PATH`. Configure workspace VS Code `typescript.tsdk` to `node_modules/typescript/lib` so editor diagnostics match CI `tsc6` identically.
- Compiler options: `"strict": true`, `"noUncheckedIndexedAccess": true`, `"exactOptionalPropertyTypes": true`, `"noImplicitOverride": true`.
- **Zero `any`:** Use `unknown` with explicit pure-TS type guards (at shell/URL boundaries) or Zod narrowing (at build/test time and inside lazy-loaded `agent-mcp-studio`).
- **Discriminated Unions:** Model `WindowMode`, `AppId`, `RecordStatus`, `ProjectMaturityStage`, `IntegrityTier`, and terminal command ASTs as strict discriminated unions.

---

## 2. Architecture & Component Boundaries

1. **OS Shell Isolation (ESLint Enforced):** `src/os/` (`WorkspaceShell`, `WindowFrame`, `useWindowStore`) must **never** import domain modules from `src/apps/`, communicating strictly via `src/os/registry.ts`.
2. **Focused Modules & Pure Logic Separation:** Keep components single-purpose (`~180` lines max guideline); isolate pointer math, `Map`-based terminal parsing, `safeJsonParse`, chunking, RRF scoring, and GQA VRAM math inside pure unit-testable functions under `src/lib/`.
3. **Token-Driven Styling:** Reference CSS custom properties and Tailwind design tokens from [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md); ban arbitrary inline hex colors inside feature components.
4. **Stable JSX Key Ordering:** Never sort `<WindowFrame>` elements by `zIndex` inside React JSX; maintain stable `openedAt`/registry order and control stacking via CSS `zIndex` only.

---

## 3. Security & Verification Integrity Coding Rules

1. **Strict Build-Time Draft Exclusion:** `src/data/drafts/` must **never** be imported by client source files (`src/`). Production builds fail if any project lacks `recordStatus === 'verified'`, `maturityStage`, and `ClaimEvidence`.
2. **Canonical 4-Tier Integrity Labels:** Every Studio tab must import and render `<IntegrityBadge>` accepting strictly one of the 4 canonical `IntegrityTier` values (`educational_visualization`, `simulated_demonstration`, `working_local_demonstration`, `verified_production_integration`—the last blocked in Releases 1–4 CI).
3. **Safe External Links & URL Sanitization:** Never render raw `<a target="_blank">` or `window.open()`. Use shared `<ExternalLink>` enforcing `sanitizeExternalUrl()` (`https:`/`mailto:` only, zero userinfo, zero control chars) and `rel="noopener noreferrer"`.
4. **Zero Unsafe Sinks & Safe Parsing:** ESLint bans `dangerouslySetInnerHTML`, `innerHTML`, `document.write`, `eval`, `Function`, string timers, raw HTML Markdown (`rehype-raw`), and prototype-unsafe bracket indexing `obj[userInput]`. Studio JSON inputs use `safeJsonParse(raw, 5000)` (`depth <= 20`, stripping `__proto__`, `constructor`, `prototype`); terminal commands use frozen `Map` lookups (`256`-char cap, BiDi/control-char strip).

---

## 4. Git, Review & Documentation Hygiene

- **Conventional Commits:** `feat(wm): ...`, `fix(a11y): ...`, `docs(arch): ...`, `test(sec): ...`.
- **Pre-Merge CI Gates:** Every PR must pass `pnpm exec tsc6 --noEmit`, ESLint security rules, `validate-content.ts`, HTML AST CSP inspection (`verify-csp-html.ts`), Vitest unit/component/integration suites, Playwright served-`dist/` E2E/CSP/`axe-core`/overflow tests, `gitleaks`, and `osv-scanner` / `trivy` before merge.
- **Documentation Sync:** Any architectural, security, or scope modification updates the corresponding `/docs` ADR or policy in the same PR.
