# Responsive Design Specification — Personal Developer OS

> **Core Principle:** Never force a miniature draggable desktop onto a phone screen. Adapt one unified OS shell gracefully across desktop, tablet, and mobile breakpoints without duplicating DOM landmarks or losing active session state.

---

## 1. Breakpoint Strategy

| Breakpoint Tier | Width Range | OS Shell Mode | Window & Navigation Behavior |
| --- | --- | --- | --- |
| **Desktop Wide** | `>= 1280px` | Framed Desktop OS (`16px` outer bezel, `14px` frame radius) | Multi-window drag (`translate3d`) & Bottom-Right (`SE`) corner resize, right-edge icon column, bottom floating pill dock, `38px` menu bar / `36px` title bar (`44px` if `pointer: coarse`). |
| **Compact Laptop** | `1024px – 1279px` | Full-Bleed Desktop OS (`0px` outer bezel) | Multi-window drag & `SE` corner resize with tighter cascading offsets; `38px` fine / `44px` coarse bar heights. |
| **Tablet** | `768px – 1023px` | Auto-Maximized Workspace | Active windows auto-maximize cleanly to inner workspace bounds; dragging & resizing disabled; Top Menu Bar displays explicit Window Switcher pill (`44px` bar + `44x44px` coarse title buttons). |
| **Mobile** | `< 768px` | **Mobile Developer OS** | Sticky status header + Recruiter Identity Summary card + 2-column App Launcher Grid -> full-screen App Sheet (`100dvh`, `← All Apps` header) + sticky bottom 4-tab Quick Dock (`Home`, `Projects`, `Labs`, `Resume`). |

---

## 2. Single Adaptive Shell & State Continuity

```mermaid
flowchart LR
    NavState["Route and App State (activeApp, selectedSlug, per-app stores)"] --> Viewport{"useViewportTier()"}
    Viewport -- ">= 1024px" --> DesktopMode["Desktop Window Layer (Floating + Dock)"]
    Viewport -- "768-1023px" --> TabletMode["Tablet Maximized Layer (Top Switcher)"]
    Viewport -- "< 768px" --> MobileMode["Mobile Launcher Grid and Full-Screen Sheet"]
```

- **Zero Duplicate DOM Landmarks:** Never mount `DesktopShell` and `MobileShell` simultaneously via `hidden md:block` / `md:hidden` (which duplicates IDs, `<h1>`, and `<header>`/`<main>` landmarks). One `WorkspaceShell` switches layout mode cleanly while rendering **only active visible app windows**.
- **Static SEO Hero Paint & Pass-1 CSS Continuity:** On initial static load, `#root` ships SSR-rendered semantic HTML (`renderToString()`) paired with `data-ssg-route` and CSS-first adaptive layout rules before `hydrateRoot()` mounts in place (with `useEffect` enabling viewport listeners post-hydration). On `< 768px` cold `/`, CSS adapts the pre-rendered identity view cleanly as the full-screen Mobile Sheet (`← All Apps` reveals the 2-column App Launcher Grid + 4-tab Quick Dock) without changing JSX tree structure on Pass 1—delivering fast mobile LCP, zero DOM teardown flashes, `CLS = 0`, and zero hydration mismatches.
- **State Continuity Across Breakpoints:** Crossing `768px` preserves `activeApp`, `selectedSlug`, and per-app Zustand slices (`Terminal` logs, `RAG` chunk input, `VRAM` parameters), while protecting desktop `bounds` from being crushed by mobile resize clamping.
- **Mobile Browser Back Support:** Opening a Mobile App Sheet calls `history.pushState` (debounced/guarded) so pressing hardware/browser **Back** cleanly returns to the Mobile App Launcher Grid (`← All Apps`) rather than exiting the site.

---

## 3. Touch, Viewport & Safe-Area Rules

1. **Dynamic Viewport & Safe Area Meta:** HTML `<head>` includes `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`, using `h-[100dvh]` and `padding-bottom: env(safe-area-inset-bottom)` on the sticky Mobile Quick Dock so browser URL bars and iOS home indicators never clip controls.
2. **Non-Overlapping `44x44px` Touch Targets:** Under `@media (pointer: coarse)` or `< 1024px`, Top Menu Bar and Window Title Bars expand to `44px` height, housing `22px` retro visual square icons inside non-overlapping `44x44px` hit containers.
3. **Interactive Diagram Adaptation:** System Design, RAG, and MCP SVG diagrams switch cleanly to a vertical numbered step-flow view below `640px` so text never shrinks into unreadable micro-labels.
4. **Zero Horizontal Overflow:** All code snippets, API contracts, and comparison tables live inside `overflow-x-auto` containers; CI asserts `document.documentElement.scrollWidth <= document.documentElement.clientWidth` across `320px–1440px`.
