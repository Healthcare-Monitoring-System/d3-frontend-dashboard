# MediPulse UI Animations — How They Work

This document explains the two decorative animation systems in the MediPulse dashboard: the **background ambient bubbles** (global, CSS-only) and the **sidebar polygonal mesh** (canvas-based, interactive).

---

## 1. Background Ambient Bubbles

### What you see
Three large blurred circular blobs of colour slowly pulse (scale up/down and fade in/out) behind the entire page. They are barely visible — more of a soft ambient glow than a hard shape.

### Where the code lives
- **CSS classes + keyframes:** `app/globals.css` — `.ui-bg-bubble`, `.ui-bg-bubble-1/2/3`, `@keyframes bubble-pulse`
- **HTML elements:** `app/layout.tsx` — three `<div>` tags injected once into the root layout

### How it works

#### The HTML
```tsx
// app/layout.tsx
<div className="ui-bg-bubble ui-bg-bubble-1" aria-hidden="true" />
<div className="ui-bg-bubble ui-bg-bubble-2" aria-hidden="true" />
<div className="ui-bg-bubble ui-bg-bubble-3" aria-hidden="true" />
```
Three empty `<div>` elements. `aria-hidden="true"` hides them from screen readers since they are purely decorative.

#### The base class
```css
.ui-bg-bubble {
  position: fixed;          /* stays in place while page scrolls */
  border-radius: 9999px;    /* makes it a perfect circle */
  background: var(--color-bubble);
  filter: blur(90px);       /* the heavy blur creates the soft glow look */
  pointer-events: none;     /* clicks pass straight through */
  z-index: 0;               /* sits below all real content */
  will-change: transform, opacity; /* GPU hint for smooth animation */
}
```

#### The positions (each bubble is different)
| Class | Size | Position | Duration | Delay |
|---|---|---|---|---|
| `.ui-bg-bubble-1` | 520×520px | Top-left corner (bleeding off screen) | 9s | 0s |
| `.ui-bg-bubble-2` | 440×440px | Middle-right (bleeding off screen) | 12s | −4s |
| `.ui-bg-bubble-3` | 480×480px | Bottom-centre (bleeding off screen) | 10s | −7s |

Negative `animation-delay` means the animation starts mid-cycle — so all three are at different phases immediately on load, rather than all pulsing in sync.

#### The keyframe
```css
@keyframes bubble-pulse {
  0%, 100% {
    transform: scale(1);
    opacity: var(--bubble-opacity-min);   /* small + dim */
  }
  50% {
    transform: scale(1.12);              /* slightly bigger */
    opacity: var(--bubble-opacity-max);  /* slightly brighter */
  }
}
```
The bubble breathes: scale 1 → 1.12 → 1, opacity min → max → min. The opacity values come from CSS variables so they change automatically with the theme.

#### Theme colours
```css
/* globals.css :root (light mode) */
--color-bubble: #00a6f4;
--bubble-opacity-min: 0.10;
--bubble-opacity-max: 0.22;

/* globals.css .dark (dark mode) */
--color-bubble: #1601d4;
--bubble-opacity-min: 0.25;
--bubble-opacity-max: 0.30;
```
Light mode uses a sky blue at low opacity. Dark mode uses a deep electric blue at slightly higher opacity to remain visible against the dark background.

---

## 2. Sidebar Polygonal Mesh

### What you see
A network of floating dots connected by thin lines that constantly drift around inside the sidebar. When you move your mouse over the sidebar, nearby dots and lines brighten and the connecting lines thicken — like a responsive wireframe that reacts to your cursor. The mesh completely fades out near the top (brand header) and bottom (user card + buttons) so those zones stay clean.

### Where the code lives
- **Component:** `components/layout/SidebarHexCanvas.tsx`
- **Integration:** `components/layout/Sidebar.tsx` — `<SidebarHexCanvas />` placed inside the `<aside>`
- **Theme tokens:** `app/globals.css` — `--color-mesh-*` and `--mesh-*-alpha` variables

### How it works

#### The canvas element
The component renders a single `<canvas>` absolutely positioned to fill the entire `<aside>`:
```tsx
<canvas
  style={{
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none',  // clicks pass through to nav links
    zIndex: 1,              // behind nav items (which are z-10)
  }}
/>
```
`pointerEvents: none` is critical — without it the canvas would block all sidebar clicks.

#### Node initialisation
On mount, 52 nodes are created with random positions and random velocities:
```ts
const nodes = Array.from({ length: 52 }, () => ({
  x:  Math.random() * sidebarWidth,
  y:  Math.random() * sidebarHeight,
  vx: (Math.random() - 0.5) * 0.56,  // drift speed ±0.28px/frame
  vy: (Math.random() - 0.5) * 0.56,
  r:  1.2 + Math.random() * 1.0,     // dot radius 1.2–2.2px
}));
```

#### The animation loop (`requestAnimationFrame`)
Every frame (~60fps) the loop does four things:

**Step 1 — Move nodes**
Each node moves by its velocity vector. When it hits a wall it bounces:
```ts
n.x += n.vx;
n.y += n.vy;
if (n.x < 0 || n.x > W) n.vx *= -1;  // reverse horizontal
if (n.y < 0 || n.y > H) n.vy *= -1;  // reverse vertical
```

**Step 2 — Draw connecting lines**
For every pair of nodes, if the distance between them is under 88px, a line is drawn. The line's opacity is based on:
- `lineBaseA` — the base alpha from the CSS token `--mesh-line-alpha`
- `hover` — how close the cursor is to either node (0 = far, 1 = on top)
- `fade` — the edge fade value (0 near top/bottom, 1 in the middle)

```ts
const lineA = Math.min(0.80, (lineBaseA + hover * 0.38 * proximity) * fade);
ctx.lineWidth = 0.65 + hover * 0.65;  // thicker when cursor is near
```

The `O(n²)` pair loop is acceptable here because n=52 means only 1,326 comparisons per frame — negligible.

**Step 3 — Draw nodes**
Each dot is drawn as a filled circle. When the cursor is within 120px:
- The dot grows slightly (`r + hover * 1.2`)
- Opacity increases
- A radial gradient "glow halo" is painted behind it using `createRadialGradient`

**Step 4 — Left-side gradient overlay**
A linear gradient from left to right (fully opaque → transparent, covering 55% of the width) is painted over the whole canvas each frame. This gives the "deeper on the left" depth effect:
```ts
const grad = ctx.createLinearGradient(0, 0, W * 0.55, 0);
grad.addColorStop(0, `rgba(${rgb}, ${gradBaseA})`);
grad.addColorStop(1, `rgba(${rgb}, 0)`);
ctx.fillRect(0, 0, W, H);
```

#### Edge fade (header and footer protection)
The `edgeFade(y, H)` function returns a 0–1 multiplier based on vertical position:
```ts
function edgeFade(y, H) {
  const top    = y < 88  ? y / 88              : 1;   // 0→1 over first 88px
  const bottom = y > H - 160 ? (H - y) / 160  : 1;   // 1→0 over last 160px
  return Math.max(0, Math.min(top, bottom));
}
```
Any node or line whose `y` position falls inside the header (top 88px) or footer (bottom 160px) zone has its alpha multiplied to zero, making it completely invisible. The zones match the pixel heights of the MediPulse brand bar and the Dr. Sarah Johnson profile card + buttons.

#### Theme token reading
Instead of hardcoding colours, every frame the component reads CSS variables:
```ts
const rgb       = getComputedStyle(document.documentElement)
                    .getPropertyValue('--color-mesh-node').trim();
const lineBaseA = parseFloat(...'--mesh-line-alpha'...);
```
This means switching between light and dark mode is instant — the canvas picks up the new values on the very next frame with no JavaScript event listener needed.

#### Theme tokens (globals.css)
```css
/* Light mode */
--color-mesh-node: 0, 166, 244;   /* sky blue rgb channels */
--color-mesh-line: 0, 166, 244;
--mesh-node-alpha: 0.80;
--mesh-line-alpha: 0.06;
--mesh-glow-alpha: 0.24;
--mesh-gradient-alpha: 0.06;

/* Dark mode (.dark) */
--color-mesh-node: 22, 1, 212;    /* electric blue #1601d4 rgb channels */
--color-mesh-line: 22, 1, 212;
--mesh-node-alpha: 0.90;
--mesh-line-alpha: 0.20;
--mesh-glow-alpha: 0.80;
--mesh-gradient-alpha: 0.06;
```
Note the values are raw `r, g, b` channel numbers (not a full `rgb()` value) so they can be composed into `rgba(${rgb}, ${alpha})` with a dynamic alpha.

#### Cleanup
When the component unmounts (e.g. navigating away), everything is properly cleaned up:
```ts
return () => {
  cancelAnimationFrame(rafId);      // stop the loop
  ro.disconnect();                  // stop watching for resize
  parent.removeEventListener('mousemove', onMove);
  parent.removeEventListener('mouseleave', onLeave);
};
```

---

## Summary Comparison

| Feature | Background Bubbles | Sidebar Mesh |
|---|---|---|
| Technology | Pure CSS (`@keyframes`, `filter: blur`) | HTML5 Canvas + `requestAnimationFrame` |
| Interactivity | None — purely passive | Yes — reacts to mouse cursor |
| Theme switching | Automatic via CSS variables | Automatic — reads CSS vars each frame |
| Performance | Near-zero (GPU composited layer) | ~1ms/frame (52 nodes, O(n²) pairs) |
| Scope | Entire page (fixed positioning) | Sidebar only (absolute inside `<aside>`) |
| Accessibility | `aria-hidden="true"` | `aria-hidden="true"`, `pointer-events: none` |
| Fade zones | N/A | Top 88px + bottom 160px fade to zero |
