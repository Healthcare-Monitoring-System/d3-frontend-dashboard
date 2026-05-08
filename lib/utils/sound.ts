/**
 * Sound utilities for MediPulse alert system.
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

/**
 * Plays an urgent double-beep for critical patient alerts.
 * Distinctly different from the test tone — higher pitch, two pulses.
 */
export function playAlertSound(volume: number): void {
  if (typeof window === 'undefined') return;

  const AudioCtx =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;

  if (!AudioCtx) return;

  const ctx = new AudioCtx();
  const gain = ctx.createGain();
  gain.connect(ctx.destination);

  // Two urgent pulses: 1200 Hz → 900 Hz, 350 ms apart
  [0, 0.35].forEach((offset) => {
    const osc = ctx.createOscillator();
    osc.connect(gain);
    osc.frequency.setValueAtTime(1200, ctx.currentTime + offset);
    osc.frequency.linearRampToValueAtTime(900, ctx.currentTime + offset + 0.18);
    gain.gain.setValueAtTime((volume / 100) * 0.55, ctx.currentTime + offset);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.28);
    osc.start(ctx.currentTime + offset);
    osc.stop(ctx.currentTime + offset + 0.3);
  });
}
