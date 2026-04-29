'use client';

import { useEffect, useRef, useState, CSSProperties } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { useAuthStore } from '@/lib/stores/authStore';
import { ROLE_HOME } from '@/lib/utils/constants';

/* ─────────────────────────────────────────────────
   Animated counter (IntersectionObserver + easing)
───────────────────────────────────────────────── */
function AnimatedNumber({
  target,
  suffix = '',
  duration = 1600,
}: {
  target: number;
  suffix?: string;
  duration?: number;
}) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const startTime = performance.now();
          const tick = (now: number) => {
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setVal(Math.round(eased * target));
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          io.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [target, duration]);

  return (
    <span ref={ref}>
      {val.toLocaleString()}
      {suffix}
    </span>
  );
}

/* ─────────────────────────────────────────────────
   Alert Pill
───────────────────────────────────────────────── */
type AlertType = 'critical' | 'warning';
interface AlertDef {
  label: string;
  sub: string;
  type: AlertType;
  pos: string;
  cycle: number;
  delay: number;
  drift: { ax: string; ay: string; ar: string };
}

/*
  Alert pill positions are relative to the padded wrapper (py-20 px-36 ≈ 80px top/bottom, 144px left/right)
  so pills float in the generous space AROUND the card, never on top of it.

  Wrapper is 340px card + 2×144px = ~628px wide, 2×80px taller than card.
  Pills are absolutely positioned within this wrapper:
    top-0   = 80px above card top
    bottom-0 = 80px below card bottom
    left-0  = 144px left of card
    right-0 = 144px right of card
*/
const ALERTS: AlertDef[] = [
  {
    // top-left — near top-left corner, offset right so it doesn't touch edge
    label: 'Critical Alert', sub: 'HR 131 bpm', type: 'critical',
    pos: 'top-4 left-2',
    cycle: 5000, delay: 400,
    drift: { ax: '-10px', ay: '10px', ar: '-3deg' },
  },
  {
    // top-right — near top-right corner
    label: 'Critical Alert', sub: 'Temp 38.9 °C', type: 'critical',
    pos: 'top-4 right-2',
    cycle: 6200, delay: 2000,
    drift: { ax: '10px', ay: '10px', ar: '3deg' },
  },
  {
    // mid-left — vertically centred, left band
    label: 'Warning', sub: 'SpO2 93 %', type: 'warning',
    pos: 'top-1/2 left-0 -translate-y-1/2',
    cycle: 7200, delay: 3600,
    drift: { ax: '-12px', ay: '6px', ar: '2deg' },
  },
  {
    // mid-right — vertically centred, right band
    label: 'Warning', sub: 'Irregular HR', type: 'warning',
    pos: 'top-1/2 right-0 -translate-y-1/2',
    cycle: 5800, delay: 1400,
    drift: { ax: '12px', ay: '6px', ar: '-2deg' },
  },
  {
    // bottom-left
    label: 'Warning', sub: 'BP 145/92', type: 'warning',
    pos: 'bottom-4 left-2',
    cycle: 8200, delay: 5200,
    drift: { ax: '-10px', ay: '-10px', ar: '4deg' },
  },
  {
    // bottom-right
    label: 'Critical Alert', sub: 'RR 28 /min', type: 'critical',
    pos: 'bottom-4 right-2',
    cycle: 6800, delay: 6600,
    drift: { ax: '10px', ay: '-10px', ar: '-4deg' },
  },
];

type PillState = 'hidden' | 'entering' | 'visible' | 'leaving';

function AlertPill({ label, sub, type, pos, cycle, delay, drift }: AlertDef) {
  const [state, setState] = useState<PillState>('hidden');
  const SHOW_MS = 2800;
  const ENTER_MS = 600;
  const LEAVE_MS = 400;

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    const run = () => {
      setState('entering');
      setTimeout(() => setState('visible'), ENTER_MS);
      setTimeout(() => {
        setState('leaving');
        setTimeout(() => setState('hidden'), LEAVE_MS);
      }, ENTER_MS + SHOW_MS);
    };
    const t = setTimeout(() => { run(); interval = setInterval(run, cycle); }, delay);
    return () => { clearTimeout(t); clearInterval(interval); };
  }, [cycle, delay]);

  const cssVars: CSSProperties = {
    '--ax': drift.ax,
    '--ay': drift.ay,
    '--ar': drift.ar,
  } as CSSProperties;

  const animClass =
    state === 'entering' ? 'lp-alert-entering' :
    state === 'leaving'  ? 'lp-alert-leaving'  : '';

  if (state === 'hidden') return null;

  const isCrit = type === 'critical';

  return (
    <div
      aria-hidden="true"
      style={cssVars}
      className={`pointer-events-none absolute ${pos} z-20 ${animClass}`}
    >
      <div className={`flex items-center gap-2.5 rounded-2xl px-3 py-2 whitespace-nowrap backdrop-blur-md ${isCrit ? 'lp-pill-crit' : 'lp-pill-warn'}`}>
        <span
          className="block h-7 w-0.75 shrink-0 rounded-full"
          style={{ background: isCrit ? 'var(--color-critical)' : 'var(--color-warning)' }}
        />
        <div
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg"
          style={{ background: isCrit ? 'color-mix(in srgb, var(--color-critical) 14%, transparent)' : 'color-mix(in srgb, var(--color-warning) 14%, transparent)' }}
        >
          {isCrit ? (
            <svg style={{ color: 'var(--color-critical)' }} className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            </svg>
          ) : (
            <svg style={{ color: 'var(--color-warning)' }} className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
        </div>
        <div>
          <p
            className="text-[11px] font-bold leading-none mb-0.5"
            style={{ color: isCrit ? 'var(--color-critical)' : 'var(--color-warning)' }}
          >
            {label}
          </p>
          <p className="text-[10px] leading-none" style={{ color: 'var(--color-text-muted)' }}>
            {sub} · P-001
          </p>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────
   Live Vitals Card
───────────────────────────────────────────────── */
const HR_SEQ   = [88, 91, 87, 93, 89, 86, 92, 95, 88];
const SPO2_SEQ = [97, 97, 96, 98, 97, 97, 96, 98, 97];
const TEMP_SEQ = [37.1, 37.2, 37.1, 37.3, 37.1, 37.2, 37.0, 37.2, 37.1];
const BP_SEQ   = ['118/76', '121/78', '119/75', '122/80', '120/77', '118/76'];

function LiveVitalsCard() {
  const [idx, setIdx] = useState(0);
  const [ticked, setTicked] = useState(false);

  useEffect(() => {
    const t = setInterval(() => {
      setIdx((i) => (i + 1) % HR_SEQ.length);
      setTicked(true);
      setTimeout(() => setTicked(false), 420);
    }, 1600);
    return () => clearInterval(t);
  }, []);

  const hr   = HR_SEQ[idx];
  const spo2 = SPO2_SEQ[idx];
  const temp = TEMP_SEQ[idx];
  const bp   = BP_SEQ[idx % BP_SEQ.length];

  const RADIUS = 26;
  const CIRC   = 2 * Math.PI * RADIUS;
  const spo2Offset = CIRC * (1 - spo2 / 100);

  return (
    <div
      className="lp-float lp-vitals-card relative flex flex-col overflow-hidden rounded-3xl border shadow-2xl"
      style={{
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        minWidth: 300,
        maxWidth: 340,
      }}
    >
      {/* header */}
      <div
        className="flex items-center justify-between px-5 py-3.5"
        style={{ borderBottom: '1px solid var(--color-card-border)' }}
      >
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-7 w-7 items-center justify-center rounded-xl"
            style={{ background: 'color-mix(in srgb, var(--color-navy) 12%, transparent)' }}
          >
            <svg className="h-4 w-4" style={{ color: 'var(--color-navy)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </span>
          <div>
            <p className="text-xs font-semibold leading-none" style={{ color: 'var(--color-text-primary)' }}>
              Patient · P-001
            </p>
            <p className="mt-0.5 text-[10px] leading-none" style={{ color: 'var(--color-text-subtle)' }}>
              ICU Bed 4
            </p>
          </div>
        </div>
        <span
          className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold"
          style={{ background: 'var(--color-normal-bg)', color: 'var(--color-normal)' }}
        >
          <span className="lp-heartbeat inline-block h-1.5 w-1.5 rounded-full" style={{ background: 'var(--color-normal)' }} />
          Live
        </span>
      </div>

      {/* ECG trace */}
      <div className="px-5 py-3" style={{ background: 'var(--color-surface-muted)' }}>
        <p
          className="mb-1.5 text-[9px] font-semibold uppercase tracking-widest"
          style={{ color: 'var(--color-text-subtle)' }}
        >
          ECG — Lead II
        </p>
        <svg viewBox="0 0 360 48" className="h-12 w-full" fill="none" aria-hidden="true">
          {[1,2,3,4].map((i) => (
            <line
              key={i}
              x1="0" y1={12 * i} x2="360" y2={12 * i}
              stroke="var(--color-chart-grid)"
              strokeWidth="0.5"
              opacity="0.5"
            />
          ))}
          <path
            className="lp-ecg-path"
            d="M0,24 L50,24 L60,24 L68,8 L74,40 L80,4 L86,44 L92,24 L120,24 L145,24 L155,24 L163,14 L169,34 L175,10 L181,38 L187,24 L215,24 L240,24 L250,24 L258,15 L264,33 L270,11 L276,37 L282,24 L310,24 L360,24"
            stroke="var(--color-navy)"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* vitals 2x2 grid */}
      <div className="grid grid-cols-2" style={{ gap: '1px', background: 'var(--color-card-border)' }}>
        {/* HR */}
        <div className="flex flex-col gap-1 px-4 py-3.5" style={{ background: 'var(--color-card-bg)' }}>
          <span className="text-[9px] font-semibold uppercase tracking-widest" style={{ color: 'var(--color-text-subtle)' }}>
            Heart Rate
          </span>
          <div className="flex items-end gap-1">
            <span
              className={`text-2xl font-bold tabular-nums ${ticked ? 'lp-tick' : ''}`}
              style={{ color: 'var(--color-critical)' }}
            >
              {hr}
            </span>
            <span className="mb-0.5 text-[10px]" style={{ color: 'var(--color-text-muted)' }}>bpm</span>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full" style={{ background: 'var(--color-surface-muted)' }}>
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${Math.min(100, (hr / 120) * 100)}%`, background: 'var(--color-critical)' }}
            />
          </div>
        </div>

        {/* SpO2 */}
        <div className="flex flex-col gap-1 px-4 py-3.5" style={{ background: 'var(--color-card-bg)' }}>
          <span className="text-[9px] font-semibold uppercase tracking-widest" style={{ color: 'var(--color-text-subtle)' }}>SpO2</span>
          <div className="flex items-center gap-2.5">
            <svg width="44" height="44" viewBox="0 0 64 64" aria-hidden="true">
              <circle cx="32" cy="32" r={RADIUS} fill="none" stroke="var(--color-surface-muted)" strokeWidth="6" />
              <circle
                cx="32" cy="32" r={RADIUS}
                fill="none"
                stroke="var(--color-normal)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={CIRC}
                strokeDashoffset={spo2Offset}
                transform="rotate(-90 32 32)"
                style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.16,1,0.3,1)' }}
              />
            </svg>
            <span className={`text-2xl font-bold tabular-nums ${ticked ? 'lp-tick' : ''}`} style={{ color: 'var(--color-normal)' }}>
              {spo2}<span className="text-sm font-semibold">%</span>
            </span>
          </div>
        </div>

        {/* Temp */}
        <div className="flex flex-col gap-1 px-4 py-3.5" style={{ background: 'var(--color-card-bg)' }}>
          <span className="text-[9px] font-semibold uppercase tracking-widest" style={{ color: 'var(--color-text-subtle)' }}>Temperature</span>
          <div className="flex items-end gap-1">
            <span
              className={`text-2xl font-bold tabular-nums ${ticked ? 'lp-tick' : ''}`}
              style={{ color: 'var(--color-warning)' }}
            >
              {temp.toFixed(1)}
            </span>
            <span className="mb-0.5 text-[10px]" style={{ color: 'var(--color-text-muted)' }}>°C</span>
          </div>
          <span
            className="inline-flex items-center gap-1 self-start rounded-full px-2 py-0.5 text-[9px] font-medium"
            style={{ background: 'var(--color-normal-bg)', color: 'var(--color-normal)' }}
          >
            <span className="h-1 w-1 rounded-full" style={{ background: 'var(--color-normal)' }} />
            Normal
          </span>
        </div>

        {/* BP */}
        <div className="flex flex-col gap-1 px-4 py-3.5" style={{ background: 'var(--color-card-bg)' }}>
          <span className="text-[9px] font-semibold uppercase tracking-widest" style={{ color: 'var(--color-text-subtle)' }}>Blood Pressure</span>
          <div className="flex items-end gap-1">
            <span
              className={`text-2xl font-bold tabular-nums ${ticked ? 'lp-tick' : ''}`}
              style={{ color: 'var(--color-navy)' }}
            >
              {bp}
            </span>
          </div>
          <span className="text-[9px]" style={{ color: 'var(--color-text-subtle)' }}>mmHg</span>
        </div>
      </div>

      {/* footer */}
      <div
        className="flex items-center justify-between px-5 py-2.5"
        style={{ borderTop: '1px solid var(--color-card-border)' }}
      >
        <span className="text-[9px]" style={{ color: 'var(--color-text-subtle)' }}>Updated just now</span>
        <div className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full lp-heartbeat" style={{ background: 'var(--color-normal)' }} />
          <span className="text-[9px] font-medium" style={{ color: 'var(--color-text-muted)' }}>Real-time stream</span>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────
   Feature item
───────────────────────────────────────────────── */
interface FeatureItemProps {
  icon: React.ReactNode;
  title: string;
  desc: string;
  delay?: number;
}

function FeatureItem({ icon, title, desc, delay = 0 }: FeatureItemProps) {
  return (
    <div
      className="flex items-start gap-3"
      style={{ animation: `lp-fade-up 0.55s ease ${delay}s both` }}
    >
      <div
        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
        style={{ background: 'color-mix(in srgb, var(--color-navy) 12%, transparent)' }}
      >
        {icon}
      </div>
      <div>
        <p className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>{title}</p>
        <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{desc}</p>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════
   MAIN PAGE — hero-only, full viewport, no scroll
══════════════════════════════════════════════════ */
export default function LandingPage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [navScrolled, setNavScrolled] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      router.replace(ROLE_HOME[user.role] ?? '/login');
    }
  }, [isAuthenticated, user, router]);

  useEffect(() => {
    const onScroll = () => setNavScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (isAuthenticated) return null;

  return (
    <div
      className="relative flex h-screen max-h-screen flex-col overflow-hidden"
      style={{ background: 'var(--background)', color: 'var(--foreground)' }}
    >
      {/* ambient bubbles */}
      <div className="ui-bg-bubble ui-bg-bubble-1" aria-hidden="true" />
      <div className="ui-bg-bubble ui-bg-bubble-2" aria-hidden="true" />
      <div className="ui-bg-bubble ui-bg-bubble-3" aria-hidden="true" />

      {/* subtle grid overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.025]"
        style={{
          backgroundImage: `
            linear-gradient(var(--color-navy) 1px, transparent 1px),
            linear-gradient(90deg, var(--color-navy) 1px, transparent 1px)
          `,
          backgroundSize: '64px 64px',
        }}
      />

      {/* ── background decorative elements ── */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {/* expanding rings */}
        {[
          { size: 320, top: '8%',  left: '2%',  dur: '7s',  delay: '0s'  },
          { size: 260, top: '55%', left: '60%', dur: '9s',  delay: '-3s' },
          { size: 200, top: '75%', left: '8%',  dur: '6s',  delay: '-5s' },
        ].map(({ size, top, left, dur, delay }, i) => (
          <div
            key={i}
            className="lp-bg-ring absolute rounded-full border"
            style={{
              width: size, height: size,
              top, left,
              borderColor: 'var(--color-navy)',
              marginLeft: -size / 2, marginTop: -size / 2,
              '--ring-dur': dur, '--ring-delay': delay,
            } as React.CSSProperties}
          />
        ))}
        {/* floating medical cross / plus marks */}
        {[
          { top: '12%', left: '18%',  dur: '9s',  delay: '0s',   size: 20 },
          { top: '70%', left: '75%',  dur: '11s', delay: '-4s',  size: 16 },
          { top: '35%', left: '88%',  dur: '8s',  delay: '-2s',  size: 18 },
          { top: '82%', left: '38%',  dur: '10s', delay: '-6s',  size: 14 },
          { top: '22%', left: '52%',  dur: '12s', delay: '-8s',  size: 12 },
        ].map(({ top, left, dur, delay, size }, i) => (
          <svg
            key={i}
            className="lp-bg-cross absolute"
            style={{
              top, left, width: size, height: size,
              color: 'var(--color-navy)',
              '--cross-dur': dur, '--cross-delay': delay,
            } as React.CSSProperties}
            viewBox="0 0 20 20" fill="currentColor"
          >
            <rect x="8" y="0" width="4" height="20" rx="1" />
            <rect x="0" y="8" width="20" height="4" rx="1" />
          </svg>
        ))}
        {/* pulsing dots */}
        {[
          { top: '48%', left: '5%',  dur: '4s', delay: '0s'   },
          { top: '15%', left: '82%', dur: '5s', delay: '-2s'  },
          { top: '88%', left: '55%', dur: '3s', delay: '-1s'  },
        ].map(({ top, left, dur, delay }, i) => (
          <div
            key={i}
            className="lp-bg-dot absolute h-2 w-2 rounded-full"
            style={{
              top, left,
              background: 'var(--color-navy)',
              '--dot-dur': dur, '--dot-delay': delay,
            } as React.CSSProperties}
          />
        ))}
        {/* slow wave lines */}
        {[0, 1].map((i) => (
          <div
            key={i}
            className="lp-bg-wave absolute h-px w-32 rounded-full"
            style={{
              top: i === 0 ? '30%' : '65%',
              left: '-128px',
              background: `linear-gradient(90deg, transparent, var(--color-navy), transparent)`,
              opacity: 0.1,
              '--wave-dur': i === 0 ? '14s' : '18s',
              '--wave-delay': i === 0 ? '0s' : '-7s',
            } as React.CSSProperties}
          />
        ))}
      </div>

      {/* ═══════════ NAVBAR ═══════════ */}
      <header
        className={`relative z-50 shrink-0 transition-all duration-300 ${navScrolled ? 'lp-nav-scrolled' : ''}`}
        style={{ background: 'transparent' }}
      >
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          {/* logo */}
          <div
            className="flex items-center gap-2.5"
            style={{ animation: 'lp-slide-left 0.5s ease 0.05s both' }}
          >
            <div
              className="relative flex h-9 w-9 items-center justify-center rounded-xl shadow-md"
              style={{ background: 'var(--color-navy)' }}
            >
              <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <span
                className="lp-ring absolute inset-0 rounded-xl border-2"
                style={{ borderColor: 'var(--color-navy)' }}
                aria-hidden="true"
              />
            </div>
            <span className="text-lg font-bold tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
              Medi<span style={{ color: 'var(--color-navy)' }}>Care</span>
            </span>
          </div>

          {/* right actions */}
          <div
            className="flex items-center gap-2.5"
            style={{ animation: 'lp-fade-in 0.5s ease 0.2s both' }}
          >
            <ThemeToggle />
            <Link
              href="/login"
              className="rounded-xl border px-4 py-2 text-sm font-semibold shadow-xs backdrop-blur-sm transition-all duration-200"
              style={{
                borderColor: 'var(--color-card-border)',
                background: 'var(--color-card-bg)',
                color: 'var(--color-text-primary)',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = 'var(--color-navy)';
                (e.currentTarget as HTMLElement).style.color = 'var(--color-navy)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = 'var(--color-card-border)';
                (e.currentTarget as HTMLElement).style.color = 'var(--color-text-primary)';
              }}
            >
              Log In
            </Link>
            <Link
              href="/login"
              className="rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:opacity-90 hover:-translate-y-px"
              style={{ background: 'var(--color-navy)' }}
            >
              Sign Up
            </Link>
          </div>
        </nav>
      </header>

      {/* ═══════════ HERO ═══════════ */}
      <section className="relative z-10 flex flex-1 items-center px-6 lg:px-10">
        <div className="mx-auto w-full max-w-7xl">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-10">

            {/* LEFT: copy */}
            <div className="flex flex-col gap-5">

              {/* eyebrow badge */}
              <div style={{ animation: 'lp-slide-left 0.5s ease 0.1s both' }}>
                <span
                  className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[11px] font-semibold uppercase tracking-widest shadow-xs backdrop-blur-sm"
                  style={{
                    borderColor: 'var(--color-card-border)',
                    background: 'var(--color-card-bg)',
                    color: 'var(--color-text-secondary)',
                  }}
                >
                  <span className="lp-heartbeat inline-block h-1.5 w-1.5 rounded-full" style={{ background: 'var(--color-normal)' }} />
                  Clinical Monitoring Platform
                </span>
              </div>

              {/* headline */}
              <h1
                className="text-[2.6rem] font-bold leading-[1.15] tracking-tight sm:text-5xl lg:text-[3rem]"
                style={{
                  color: 'var(--color-text-primary)',
                  animation: 'lp-fade-up 0.6s ease 0.15s both',
                }}
              >
                Smart monitoring<br />
                for every<br />
                <span className="lp-shimmer-text">patient. Every role.</span>
              </h1>

              {/* subtext */}
              <p
                className="max-w-md text-[15px] leading-relaxed"
                style={{
                  color: 'var(--color-text-secondary)',
                  animation: 'lp-fade-up 0.6s ease 0.28s both',
                }}
              >
                MediCare streams live vitals from IoT bedside devices directly to your clinical workspace — with instant threshold alerts and purpose-built dashboards for doctors, nurses, and administrators.
              </p>

              {/* feature items */}
              <div className="flex flex-col gap-3 pt-1">
                <FeatureItem
                  delay={0.35}
                  icon={
                    <svg className="h-4 w-4" style={{ color: 'var(--color-navy)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  }
                  title="Sub-2s alert delivery"
                  desc="Critical thresholds trigger instant push notifications across all connected devices."
                />
                <FeatureItem
                  delay={0.42}
                  icon={
                    <svg className="h-4 w-4" style={{ color: 'var(--color-navy)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  }
                  title="Role-based access control"
                  desc="Separate, audited dashboards for doctors, patients, and administrative staff."
                />
                <FeatureItem
                  delay={0.49}
                  icon={
                    <svg className="h-4 w-4" style={{ color: 'var(--color-navy)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18" />
                    </svg>
                  }
                  title="IoT device integration"
                  desc="Plug-in support for bedside monitors transmitting HR, SpO2, temperature, and BP."
                />
              </div>

              {/* CTA + stats */}
              <div
                className="flex flex-col gap-4 pt-1"
                style={{ animation: 'lp-fade-up 0.6s ease 0.55s both' }}
              >
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:opacity-90 hover:-translate-y-px hover:shadow-lg"
                    style={{ background: 'var(--color-navy)' }}
                  >
                    Get Started
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </Link>

                </div>

                {/* stats */}
                <div
                  className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t pt-4"
                  style={{ borderColor: 'var(--color-card-border)' }}
                >
                  {[
                    { value: 10000, suffix: '+', label: 'Patients Monitored', color: 'var(--color-navy)' },
                    { value: 99, suffix: '.9%', label: 'Platform Uptime', color: 'var(--color-normal)' },
                    { value: 3, suffix: '', label: 'Clinical Roles', color: 'var(--color-warning)' },
                  ].map((s, i) => (
                    <div key={s.label} className="lp-stat" style={{ animationDelay: `${i * 0.35}s` }}>
                      <div className="text-xl font-bold tabular-nums" style={{ color: s.color }}>
                        <AnimatedNumber target={s.value} suffix={s.suffix} />
                      </div>
                      <p className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>{s.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT: vitals card + alert pills */}
            <div
              className="relative flex items-center justify-center"
              style={{ animation: 'lp-fade-up 0.7s ease 0.3s both' }}
            >
              {/* glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-12 inset-y-0 -z-10 rounded-full blur-3xl"
                style={{
                  background: 'radial-gradient(ellipse, color-mix(in srgb, var(--color-navy) 18%, transparent) 0%, transparent 70%)',
                }}
              />
              {/* Padded wrapper — pills float in the surrounding space, card sits in the centre */}
              <div className="relative py-20 px-36">
                {ALERTS.map((a) => (
                  <AlertPill key={a.pos} {...a} />
                ))}
                <LiveVitalsCard />
              </div>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}