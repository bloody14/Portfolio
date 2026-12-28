# Design System Specification — Personal Developer OS

> **Purpose:** Complete WCAG-verified color tokens, typography scale, borders, hard-offset shadows, coarse/fine touch chrome dimensions, and motion tokens for Phase 1 implementation.

---

## 1. Color Token System (Warm Tactile Workstation — Unified V1 Palette)

*(Note: Alternate persisted themes such as `platinum-accessible` are **deferred** out of V1 to avoid anti-FOUC inline `<head>` scripts that conflict with `script-src 'self'`. High-contrast and reduced-motion preferences are supported natively via CSS `@media (prefers-contrast: more)` and `@media (prefers-reduced-motion: reduce)`.)*

### 1.1 Surface & Neutral Palette
| Token | Hex | Role & Usage |
| --- | --- | --- |
| `--color-canvas` | `#F6F1E4` | Main warm cream desktop background |
| `--color-surface-beige` | `#EDE4D0` | Soft beige secondary panels, sidebars, inactive window bars, dock pill |
| `--color-surface-paper` | `#FFFDF7` | Active window body, cards, code/diagram paper canvas |
| `--color-surface-subtle` | `#E3DAC5` | Hover rows, subtle wells, table headers |
| `--color-ink-primary` | `#1F201E` | Charcoal primary body text, headings, window labels |
| `--color-ink-secondary` | `#5A554E` | Warm muted grey-brown secondary copy, metadata (`BANNED` on `#6BA6AB` teal bar) |
| `--color-ink-inverse` | `#FFFDF7` | Inverse text on `--color-teal-primary`, `--color-sage-primary`, and `--color-terracotta` |
| `--color-border-strong` | `#2E2A26` | Mandatory crisp dark charcoal borders on windows, buttons, folders, dock, scrollbar thumbs |
| `--color-border-subtle` | `#D1C7B1` | Non-interactive decorative card dividers and table row lines only |

### 1.2 Brand & Functional Accents
| Token | Hex | Role & Usage |
| --- | --- | --- |
| `--color-teal-bar` | `#6BA6AB` | Top system menu bar & active primary window title bars (paired **only** with `--color-ink-primary`) |
| `--color-teal-primary` | `#1F6E75` | Primary CTA buttons, active focus badges, links on `#F6F1E4`/`#FFFDF7` (`BANNED` on `#E3DAC5` subtle wells) |
| `--color-teal-tint` | `#D8ECEB` | Active sidebar row fill, info callouts (paired with `--color-ink-primary`) |
| `--color-sage-primary` | `#4C6B50` | Secondary badges, `"Working Local Demonstration"` & verified status pills (paired with `--color-ink-inverse`) |
| `--color-sage-tint` | `#DDE8DD` | Sage window header variant (System Design / Backend Labs) & positive callouts |
| `--color-ochre-folder` | `#E6B85C` | Desktop folder fill, `"Simulated Demonstration"` badge (paired **only** with `--color-ink-primary` + mandatory `1.75px–2px` `#2E2A26` outline) |
| `--color-ochre-tint` | `#F7E8C4` | Highlight notes and gentle warning callouts |
| `--color-terracotta` | `#B84A39` | Close button `:hover` fill / error dialog title bar (paired **only** with `--color-ink-inverse` `#FFFDF7` + `#2E2A26` border) |
| `--color-terracotta-text` | `#943425` | Error/alert foreground text on `#FFFDF7`, `#F6F1E4`, `#EDE4D0`, `#E3DAC5`, and `#F7E8C4` surfaces (`>= 4.5:1` AA) |

### 1.3 Terminal Surface Tokens (Warm Charcoal — Non-Hacker)
| Token | Hex | Role & Usage |
| --- | --- | --- |
| `--color-terminal-bg` | `#1F2220` | Warm charcoal terminal body (never pure `#000000` neon matrix) |
| `--color-terminal-fg` | `#F2EDE0` | Warm cream monospace text |
| `--color-terminal-prompt` | `#74B9BE` | Muted teal prompt indicator |
| `--color-terminal-accent` | `#8FB893` | Sage green output highlight |
| `--color-terminal-warn` | `#E6B85C` | Warm amber notices (`8.70:1` on `#1F2220`) |

### 1.4 Audited WCAG 2.1 Relative Luminance Contrast Table
- `#1F201E` (`--color-ink-primary`) on `#F6F1E4` (`--color-canvas`): **14.51:1** (AAA)
- `#F2EDE0` (`--color-terminal-fg`) on `#1F2220` (`--color-terminal-bg`): **13.74:1** (AAA)
- `#1F201E` (`--color-ink-primary`) on `#E6B85C` (`--color-ochre-folder`): **8.86:1** (AAA)
- `#5A554E` (`--color-ink-secondary`) on `#F6F1E4` (`--color-canvas`): **6.55:1** (AA+) / on `#EDE4D0`: **5.84:1** (AA+) / on `#E3DAC5`: **5.31:1** (AA+)
- `#1F201E` (`--color-ink-primary`) on `#6BA6AB` (`--color-teal-bar`): **5.97:1** (AA+)
- `#FFFDF7` (`--color-ink-inverse`) on `#4C6B50` (`--color-sage-primary`): **5.85:1** (AA)
- `#FFFDF7` (`--color-ink-inverse`) on `#1F6E75` (`--color-teal-primary`): **5.82:1** (AA)
- `#FFFDF7` (`--color-ink-inverse`) on `#B84A39` (`--color-terracotta`): **5.06:1** (AA)
- `#943425` (`--color-terracotta-text`) on `#EDE4D0` / `#E3DAC5` / `#F7E8C4`: **>= 5.3:1** (AA)
- **Guardrail:** Never place `#5A554E` on `#6BA6AB` (`2.70:1`), `#1F6E75` on `#E3DAC5` (`4.26:1`), `#1F201E` on `#B84A39` (`3.18:1`), or `#FFFDF7` on `#E6B85C` (`1.81:1`).

---

## 2. Typography System

### 2.1 Font Families (Self-Hosted `.woff2`, Latin Subset, Zero External Font CDNs)
- **`--font-sans` (`Plus Jakarta Sans` variable `.woff2`, fallback `system-ui, sans-serif`):** UI controls, headings, and editorial case study prose (`font-display: swap` + `@font-face` `size-adjust` / metric overrides to prevent `CLS`).
- **`--font-mono` (`IBM Plex Mono` weights `400` and `600` `.woff2` only, fallback `ui-monospace, monospace`):** Menu bar labels, window title bars, terminal, API/DB contracts, and integrity badges. *(Weight `500` omitted to avoid an extra font download; `Silkscreen` sub-12px pixel font dropped to preserve readability and byte budgets.)*

### 2.2 Type Scale (`12px` Minimum UI Floor)
| Token | Size / Line-Height | Weight | Usage |
| --- | --- | --- | --- |
| `--text-xs` | `12px / 16px` | 600 (mono) / 500 (sans) | Icon labels, status bar, metadata chips (`12px` hard floor) |
| `--text-sm` | `13.5px / 20px` | 400 / 600 | Window title bars (`mono 600`), terminal lines, sidebar items |
| `--text-base` | `15px / 24px` | 400 | Case study prose, About Me bio, lab explanations |
| `--text-lg` | `18px / 26px` | 600 | Section subheadings inside windows |
| `--text-xl` | `22px / 28px` | 700 | Window hero headers / Case study titles |
| `--text-2xl` | `28px / 34px` | 700 | About Me primary identity headline (`<h1>`) |

---

## 3. Borders, Radii & Hard-Offset Shadows

| Token | Value | Usage |
| --- | --- | --- |
| `--border-window` | `2px solid var(--color-border-strong)` | Outer desktop bezel (`>= 1280px`), application windows, dock pill |
| `--border-control` | `1.5px solid var(--color-border-strong)` | Tactile buttons, inputs, badges, icon cards, **scrollbar thumbs** |
| `--border-divider` | `1px solid var(--color-border-subtle)` | Internal non-interactive separators only |
| `--radius-frame` | `14px` | Outer desktop viewport bezel (`>= 1280px` only; `0px` flush `< 1280px`) |
| `--radius-window` | `10px` | Application windows |
| `--radius-control` | `6px` | Buttons, input fields, sidebar active rows |
| `--radius-badge` | `9999px` | Pill badges, floating dock, icon label pills |
| `--shadow-hard-sm` | `2px 2px 0px #2E2A26` | Buttons, cards, chips (`0px 0px` + `translate(2px, 2px)` on `:active`) |
| `--shadow-hard-md` | `4px 4px 0px #2E2A26` | Active focused window & floating dock |
| `--shadow-hard-inactive` | `2px 2px 0px #6A635B` | Unfocused background windows |
| `--shadow-hard-frame` | `8px 8px 0px #3D352E` | Outer desktop OS frame shadow (`>= 1280px`) |

---

## 4. Spacing, Touch Chrome & Component Anatomy

### 4.1 Spacing & Pointer-Adaptive Chrome Dimensions
- **Top System Menu Bar:** `38px` (`--bar-height`) on `@media (pointer: fine) and (min-width: 1024px)`; automatically **`44px`** on `@media (pointer: coarse)` or `< 1024px` (plus `2px` bottom border).
- **Dock Clearance:** Floating pill dock sits `14px` above bottom edge; workspace safe bottom margin reserves `76px` so default windows never obscure the dock.
- **Desktop Icon Grid (`>= 1024px`):** Right-edge column, `84px x 88px` button cells, `16px` gap.

### 4.2 Window Chrome Anatomy
1. **Title Bar (`36px` fine desktop; `44px` on `@media (pointer: coarse)` or `< 1024px`):**
   - Active state: `--color-teal-bar` (`#6BA6AB`) with `--color-ink-primary` (`#1F201E`) bold `--font-mono`.
   - Inactive state: `--color-surface-beige` (`#EDE4D0`) with `--color-ink-secondary` (`#5A554E`).
   - Right-aligned controls (`22x22px` visual box): on `pointer: fine`, `32x32px` hit area; on `pointer: coarse` / `< 1024px`, **`44x44px` non-overlapping hit area** (`0px` gap, `11px` padding around visual box) inside the `44px` title bar. Minimize (`_`), Maximize/Restore (`□`), Close (`×` inverting to `--color-ink-inverse` `#FFFDF7` on `--color-terracotta` `#B84A39` hover).
2. **Mandatory Integrity Ribbon (`28px` height on Engineering Studios & Terminal):**
   - Directly below title bar; displays the active tab's canonical `IntegrityBadge` (`Educational Visualization`, `Simulated Demonstration`, `Working Local Demonstration`, or `Verified Production Integration`) + concise `scopeNotice`.
3. **Scrollable Content Pane & Resize Grip:**
   - Custom scrollbar (`10px` track `--color-surface-beige`, thumb `--color-surface-subtle` with **`1.5px solid #2E2A26`** border for WCAG 1.4.11 non-text contrast).
   - Single Bottom-Right (`SE`) corner resize grip (`16x16px` hit zone, visible diagonal grip lines) active on `>= 1024px` when not maximized.

### 4.3 Focus Rings & Motion Tokens (`LazyMotion` + `domAnimation`)
| Element / Transition | Spec | Reduced-Motion / Surface Guard |
| --- | --- | --- |
| **Focus Ring (Light Surfaces)** | `2px solid #1F6E75` + `2px` `#FFFDF7` outer offset on `:focus-visible` | Always preserved |
| **Focus Ring (On `#6BA6AB` Teal Bars)** | **`2px solid #1F201E` (`5.97:1`) + `2px` `#FFFDF7` outer offset** | Required because `#1F6E75`/`#FFFDF7` fail `3:1` against `#6BA6AB` |
| **Window Open** | `scale: 0.96 -> 1`, `opacity: 0 -> 1`, `y: 10 -> 0`; Spring `{ stiffness: 380, damping: 28, mass: 0.8 }` | Instant `opacity` fade (`120ms`) |
| **Window Minimize / Close** | `scale: 1 -> 0.94`, `opacity: 1 -> 0`; Ease-out `160ms` (inner wrapper only) | Instant unmount / `100ms` fade |
| **Dock Icon Hover** | `y: 0 -> -4px`; Spring `{ stiffness: 450, damping: 24 }` | Border/background highlight only |
| **Tactile Button Press** | `translate(2px, 2px)` + hard shadow reduced to `0px` (`80ms`) | Color state change only |
