/**
 * Sound utilities for D3 Healthcare alert system.
 * Uses the Web Audio API — no external dependencies, SSR-safe.
 */

/**
 * Plays a short test tone at the given volume (0–100).
 * Safe to call from any client-side event handler.
 */
export function playTestSound(volume: number): void {
  if (typeof window === 'undefined') return;

  const AudioCtx =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;

  if (!AudioCtx) return;

  const ctx = new AudioCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.frequency.setValueAtTime(880, ctx.currentTime);
  gain.gain.setValueAtTime((volume / 100) * 0.4, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);

  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.5);
}
