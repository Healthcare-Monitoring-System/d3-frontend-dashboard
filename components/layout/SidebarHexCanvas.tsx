'use client';

import { useEffect, useRef } from 'react';

// ── Polygonal mesh configuration ─────────────────────────────────────────────
const NODE_COUNT   = 52;     // total floating nodes
const MAX_DIST     = 88;     // max px between nodes to draw a connecting line
const NODE_SPEED   = 0.28;   // base drift speed
const HOVER_RADIUS = 120;    // cursor influence radius (px)

// Fade zones — completely transparent inside these bands
const FADE_TOP    = 88;
const FADE_BOTTOM = 160;

interface Node {
  x: number; y: number;
  vx: number; vy: number;
  r: number; // base dot radius
}

function edgeFade(y: number, H: number): number {
  const top    = y < FADE_TOP    ? y / FADE_TOP                 : 1;
  const bottom = y > H - FADE_BOTTOM ? (H - y) / FADE_BOTTOM   : 1;
  return Math.max(0, Math.min(top, bottom));
}

export function SidebarHexCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let mx = -9999;
    let my = -9999;

    /* ── Resize ──────────────────────────────────────────────────────────── */
    let W = 0, H = 0;
    const resize = () => {
      W = canvas.width  = parent.offsetWidth;
      H = canvas.height = parent.offsetHeight;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);

    /* ── Mouse ───────────────────────────────────────────────────────────── */
    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mx = e.clientX - rect.left;
      my = e.clientY - rect.top;
    };
    const onLeave = () => { mx = -9999; my = -9999; };
    parent.addEventListener('mousemove', onMove);
    parent.addEventListener('mouseleave', onLeave);

    /* ── Initialise nodes ────────────────────────────────────────────────── */
    const nodes: Node[] = Array.from({ length: NODE_COUNT }, () => ({
      x:  Math.random() * (parent.offsetWidth),
      y:  Math.random() * (parent.offsetHeight),
      vx: (Math.random() - 0.5) * NODE_SPEED * 2,
      vy: (Math.random() - 0.5) * NODE_SPEED * 2,
      r:  1.2 + Math.random() * 1.0,
    }));

    /* ── Read CSS token helpers ──────────────────────────────────────────── */
    const cssVar = (name: string) =>
      getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    const cssNum = (name: string) => parseFloat(cssVar(name)) || 0;

    /* ── Render loop ─────────────────────────────────────────────────────── */
    const tick = () => {
      ctx.clearRect(0, 0, W, H);

      // Read theme tokens each frame so theme switches apply instantly
      const rgb          = cssVar('--color-mesh-node') || '80,120,220';
      const nodeBaseA    = cssNum('--mesh-node-alpha')    || 0.22;
      const lineBaseA    = cssNum('--mesh-line-alpha')    || 0.09;
      const glowBaseA    = cssNum('--mesh-glow-alpha')    || 0.14;
      const gradBaseA    = cssNum('--mesh-gradient-alpha') || 0.035;

      /* Move nodes, bounce off walls */
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > W)  n.vx *= -1;
        if (n.y < 0 || n.y > H)  n.vy *= -1;
        n.x = Math.max(0, Math.min(W, n.x));
        n.y = Math.max(0, Math.min(H, n.y));
      }

      /* ── Draw connecting lines ─────────────────────────────────────────── */
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const fa = edgeFade(a.y, H);
        if (fa <= 0) continue;

        const dma    = Math.hypot(a.x - mx, a.y - my);
        const hoverA = dma < HOVER_RADIUS ? (1 - dma / HOVER_RADIUS) : 0;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > MAX_DIST) continue;

          const fb = edgeFade(b.y, H);
          if (fb <= 0) continue;

          const fade      = fa * fb;
          const proximity = 1 - dist / MAX_DIST;

          const dmb    = Math.hypot(b.x - mx, b.y - my);
          const hoverB = dmb < HOVER_RADIUS ? (1 - dmb / HOVER_RADIUS) : 0;
          const hover  = Math.max(hoverA, hoverB);

          const lineA = Math.min(0.80, (lineBaseA + hover * 0.38 * proximity) * fade);

          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(${rgb},${lineA.toFixed(3)})`;
          ctx.lineWidth   = 0.65 + hover * 0.65;
          ctx.stroke();
        }
      }

      /* ── Draw nodes ────────────────────────────────────────────────────── */
      for (const n of nodes) {
        const fade = edgeFade(n.y, H);
        if (fade <= 0) continue;

        const dm    = Math.hypot(n.x - mx, n.y - my);
        const hover = dm < HOVER_RADIUS ? (1 - dm / HOVER_RADIUS) : 0;
        const alpha = Math.min(0.95, (nodeBaseA + hover * 0.55) * fade);

        // Outer soft glow when near cursor
        if (hover > 0.1) {
          const glowR = n.r + 6 * hover;
          const grd   = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, glowR);
          grd.addColorStop(0, `rgba(${rgb},${(glowBaseA * hover * fade).toFixed(3)})`);
          grd.addColorStop(1, `rgba(${rgb},0)`);
          ctx.beginPath();
          ctx.arc(n.x, n.y, glowR, 0, Math.PI * 2);
          ctx.fillStyle = grd;
          ctx.fill();
        }

        // Core dot
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + hover * 1.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb},${alpha.toFixed(3)})`;
        ctx.fill();
      }

      /* ── Subtle left-side gradient overlay ────────────────────────────── */
      const grad = ctx.createLinearGradient(0, 0, W * 0.55, 0);
      grad.addColorStop(0, `rgba(${rgb},${gradBaseA.toFixed(3)})`);
      grad.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      parent.removeEventListener('mousemove', onMove);
      parent.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1,
      }}
    />
  );
}
