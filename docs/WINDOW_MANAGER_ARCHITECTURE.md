# Window Manager Architecture — Personal Developer OS

> **Goal:** Deliver crisp, predictable window management with zero-jank pointer dragging, clean focus handoff, safe viewport clamping, and full keyboard equivalence.

---

## 1. Window Data Model (9 Singleton `AppId`s)

```ts
export type AppId =
  | 'about'
  | 'projects'
  | 'resume'
  | 'terminal'
  | 'backend-studio'
  | 'system-design'
  | 'rag-lab'
  | 'agent-mcp-studio'
  | 'llm-studio';

export type WindowMode = 'normal' | 'maximized';

export interface WindowBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WindowInstance {
  id: AppId;
  title: string;
  mode: WindowMode;
  isMinimized: boolean;
  zIndex: number;
  bounds: WindowBounds;
  restoreBounds: WindowBounds | null; // Preserved even if maximized -> minimized -> restored
  minWidth: number;
  minHeight: number;
  openedAt: number;
}
```
- **Singleton Rule:** Opening an existing app restores and focuses its singleton instance (`Contact` opens as an accessible Quick Contact Modal rather than a 10th floating window).
- **Focus Order Stack:** `useWindowStore` maintains `focusOrder: AppId[]` alongside `activeWindowId` so closing or minimizing the focused window deterministically promotes the next top non-minimized window.

---

## 2. Window Lifecycle State Machine

```mermaid
stateDiagram-v2
    [*] --> Closed
    Closed --> OpenFocused: "openApp(id) on Desktop"
    Closed --> MaximizedFocused: "openApp(id) on Tablet 768-1023px"
    OpenFocused --> OpenBlurred: "focusApp(otherId)"
    OpenBlurred --> OpenFocused: "PointerDown / FocusCapture / Dock Click"
    OpenFocused --> Minimized: "Minimize button or Focused Dock Click"
    OpenBlurred --> Minimized: "Minimize button"
    OpenFocused --> MaximizedFocused: "Maximize button"
    MaximizedFocused --> MaximizedBlurred: "openApp(otherId) / focusApp(otherId)"
    MaximizedBlurred --> MaximizedFocused: "Dock / Window Switcher"
    MaximizedFocused --> Minimized: "Minimize (preserves mode='maximized' + restoreBounds)"
    Minimized --> OpenFocused: "Dock / Switcher (when mode=='normal')"
    Minimized --> MaximizedFocused: "Dock / Switcher (when mode=='maximized')"
    MaximizedFocused --> OpenFocused: "Restore button (applies restoreBounds)"
    OpenFocused --> Closed: "Close button (promotes next focusOrder or focus trigger)"
    MaximizedFocused --> Closed: "Close button"
    Minimized --> Closed: "Close from Window Menu"
```

---

## 3. Z-Index Hierarchy & Stable JSX DOM Rendering

- **CRITICAL DOM INVARIANT:** Render `Object.values(windows)` in **stable `openedAt`/registry key order**, applying `zIndex` solely via CSS! Never `.sort()` rendered `<WindowFrame>` JSX children by `zIndex` (reparenting DOM nodes resets `scrollTop` and breaks focus during `onFocusCapture`).
- **Z-Index Normalization:** When `nextZIndex > 450`, synchronously remap **all** windows (open + minimized) sorted stably by `(zIndex, openedAt)` onto `100..100+n-1` and reset `nextZIndex = 100 + n`.

| Layer | Z-Index Range | Elements |
| --- | --- | --- |
| **Desktop Surface & Right-Edge Icons** | `0 – 10` | Warm cream canvas, dot-grid background, desktop icon `<nav>` |
| **Application Windows** | `100 – 499` | Active and inactive windows (`<= 9` max) |
| **Top System Menu Bar & Mobile Header** | `600` | Global menus, status tray, Window Switcher |
| **Floating Pill Dock & Mobile Quick Dock** | `700` | Bottom dock launcher & active dot indicators |
| **Dropdown Menus & Popovers** | `800` | Apps / Windows dropdowns, AI Labs dock popover |
| **Quick Launcher & Contact Modal** | `900 – 950` | `Cmd/Ctrl+K` dialog, Quick Contact modal |
| **Skip-to-Content Focus Link** | `1000` | Keyboard accessibility bypass link |

---

## 4. Pointer Dragging, Corner Resizing & Workspace Clamping

### 4.1 Pointer-Safe Drag + Framer Motion Wrapper Split
- **Wrapper Split (Avoids Transform Collision):**
  - *Outer Position Wrapper (`<div>`):* Receives `transform: translate3d(Math.round(x), Math.round(y), 0)`, `width`, `height`, `zIndex`.
  - *Inner Motion Shell (`<m.div>`):* Runs `LazyMotion` (`domAnimation`) enter/exit `scale`/`opacity`/`y` transitions cleanly without overwriting drag coordinates.
- **Pointer Capture Safety:**
  - Dragging initiates **only** on Title Bar `onPointerDown` when `mode !== 'maximized'`, primary button (`pointerType !== 'mouse' || button === 0`), and `!target.closest('button, a, input, [data-no-drag]')` **before** calling `setPointerCapture`.
  - Apply `touch-action: none` on the drag title bar & resize grip while keeping `touch-action: pan-y` on scrollable window content.
  - Require a **`4px` pointer movement threshold** before entering active drag; abort/commit cleanly on `pointerup`, `pointercancel`, `lostpointercapture`, `window.blur`, `document.visibilitychange`, or `Escape` (reverting on `Escape`), and always restore `user-select`.

### 4.2 Bottom-Right (`SE`) Corner Resize (`>= 1024px`, Disabled When Maximized)
- Rather than 8-direction edge handles (which collide with `10px` scrollbars and coarse touch controls), provide a clean **Bottom-Right (`SE`) corner resize grip** (`16x16px` hit zone) plus keyboard-accessible `Maximize/Restore` and optional Left/Right half-snap presets.
- Updates `width`/`height` via `requestAnimationFrame` un-animated during drag (`clamp(width, minWidth, workspaceWidth - x)` and `clamp(height, minHeight, workspaceHeight - y)`, default `minWidth: 360, minHeight: 280` bounded by workspace size), committing once to Zustand on `pointerup`.

### 4.3 Inner Workspace Clamping & Mobile Resize Protection
- Clamping uses **inner workspace coordinates** (accounting for `16px` outer bezel on `>= 1280px`, `menuBarHeight` [`38px` fine / `44px` coarse], and `76px` bottom dock reserve).
- Keep at least `160px` of title bar horizontally reachable during drag (`y >= 0` relative to workspace top).
- **Mobile Shrink Guard:** When viewport crosses below `768px` (Mobile OS mode), **do not run `reclampAllWindows()`** against `375px` width so desktop `bounds` remain intact if resized back up. On `>= 768px` resize, reclamp cleanly.

---

## 5. Keyboard Accessibility & Focus Restoration

- **Initial Load Focus:** Remains naturally on `<body>` so the very first `Tab` lands on **"Skip to active application"**.
- **Opening & Switching:** Clicking/focusing inside any background window (`onFocusCapture`) promotes it in `focusOrder`. `Cmd/Ctrl + K` Launcher and Top Bar `Windows` menu restore/focus any app without dragging.
- **Close / Minimize Focus Restoration:** Closing or minimizing the focused window transfers focus to the next top window in `focusOrder`, or back to the triggering Dock/Desktop button (`lastTriggerRef`) if no open windows remain. Exiting `<AnimatePresence>` wrappers apply `inert`, `pointer-events-none`, and `aria-hidden="true"` during the `160ms` close transition.
