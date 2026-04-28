'use client';

import { useEffect, useRef, useState, CSSProperties } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { useAuthStore } from '@/lib/stores/authStore';
import { ROLE_HOME } from '@/lib/utils/constants';

/* ─── Animated counter ─── */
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

/* ─── Alert pill types ─── */
type AlertType = 'critical' | 'warning';
interface AlertDef {
  label: string;
  sub: string;
  type: AlertType;
  /** Tailwind absolute position classes relative to the card wrapper */
  pos: string;
  cycle: number;
  delay: number;
  /** Direction vector for drift animation  (random feel per slot) */
  drift: { ax: string; ay: string; ar: string };
}

const ALERTS: AlertDef[] = [
  {
    label: 'Critical Alert', sub: 'HR 131 bpm', type: 'critical',
    pos: '-top-14 -left-4 lg:-left-52',
    cycle: 5000, delay: 400,
    drift: { ax: '-14px', ay: '16px', ar: '-4deg' },
  },
  {
    label: 'Critical Alert', sub: 'Temp 38.9 °C', type: 'critical',
    pos: '-top-14 -right-4 lg:-right-52',
    cycle: 6200, delay: 2000,
    drift: { ax: '14px', ay: '16px', ar: '4deg' },
  },
  {
    label: 'Warning', sub: 'SpO₂ 93 %', type: 'warning',
    pos: 'top-1/3 -left-4 lg:-left-60',
    cycle: 7200, delay: 3600,
    drift: { ax: '-20px', ay: '8px', ar: '3deg' },
  },
  {
    label: 'Warning', sub: 'Irregular HR', type: 'warning',
    pos: 'top-1/3 -right-4 lg:-right-60',
    cycle: 5800, delay: 1400,
    drift: { ax: '20px', ay: '8px', ar: '-3deg' },
  },
  {
    label: 'Warning', sub: 'BP 145/92', type: 'warning',
    pos: 'bottom-8 -left-4 lg:-left-56',
    cycle: 8200, delay: 5200,
    drift: { ax: '-12px', ay: '-16px', ar: '5deg' },
  },
  {
    label: 'Critical Alert', sub: 'RR 28 /min', type: 'critical',
    pos: 'bottom-8 -right-4 lg:-right-56',
    cycle: 6800, delay: 6600,
    drift: { ax: '12px', ay: '-16px', ar: '-5deg' },
  },
];

type PillState = 'hidden' | 'entering' | 'visible' | 'leaving';

function AlertPill({ label, sub, type, pos, cycle, delay, drift }: AlertDef) {
  const [state, setState] = useState<PillState>('hidden');
  const SHOW_MS = 2800;
  const ENTER_MS = 550;
  const LEAVE_MS = 450;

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

    const t = setTimeout(() => {
      run();
      interval = setInterval(run, cycle);
    }, delay);

    return () => { clearTimeout(t); clearInterval(interval); };
  }, [cycle, delay]);

  const isCrit = type === 'critical';

  /* CSS vars power the keyframe drift direction */
  const cssVars: CSSProperties = {
    '--ax': drift.ax,
    '--ay': drift.ay,
    '--ar': drift.ar,
  } as CSSProperties;

  const animClass =
    state === 'entering' ? 'lp-alert-entering' :
    state === 'leaving'  ? 'lp-alert-leaving'  : '';

  if (state === 'hidden') return null;

  return (
    <div
      aria-hidden="true"
      style={cssVars}
      className={`pointer-events-none absolute ${pos} z-20 ${animClass}`}
    >
      <div
        className={`flex items-center gap-2.5 rounded-2xl shadow-xl backdrop-blur-md border px-3.5 py-2.5 whitespace-nowrap ${
          isCrit
            ? 'bg-critical-bg/90 border-critical/25'
            : 'bg-warning-bg/90 border-warning/25'
        }`}
      >
        {/* coloured left accent bar */}
        <span className={`block h-8 w-1 rounded-full shrink-0 ${isCrit ? 'bg-critical' : 'bg-warning'}`} />

        {/* icon */}
        <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl ${isCrit ? 'bg-critical/15' : 'bg-warning/15'}`}>
          {isCrit ? (
            <svg className="h-4 w-4 text-critical" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          ) : (
            <svg className="h-4 w-4 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
        </div>

        {/* text */}
        <div>
          <p className={`text-xs font-bold leading-none mb-0.5 ${isCrit ? 'text-critical' : 'text-warning'}`}>
            {label}
          </p>
          <p className="text-[10px] leading-none text-text-muted">{sub} — P001</p>
        </div>
      </div>
    </div>
  );
}

/* ─── Live vitals card ─── */
const HR_SEQ   = [88, 91, 87, 93, 89, 86, 92, 95, 88];
const SPO2_SEQ = [97, 97, 96, 98, 97, 97, 96, 98, 97];
const TEMP_SEQ = [37.1, 37.2, 37.1, 37.3, 37.1, 37.2, 37.0, 37.2, 37.1];

function LiveVitalsCard() {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % HR_SEQ.length), 1600);
    return () => clearInterval(t);
  }, []);

  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-card-border bg-card-bg p-5 shadow-xl backdrop-blur-sm lp-float"
      style={{ minWidth: 280 }}
    >
      {/* header */}
      <div className="mb-4 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-widest text-text-muted">
          Patient P001 — Live
        </span>
        <span className="flex items-center gap-1.5 rounded-full bg-normal-bg px-2.5 py-1 text-xs font-semibold text-normal">
          <span className="lp-heartbeat inline-block h-2 w-2 rounded-full bg-normal" />
          Live
        </span>
      </div>

      {/* ECG */}
      <div className="mb-4 overflow-hidden rounded-xl" style={{ background: 'var(--color-surface-muted)' }}>
        <svg viewBox="0 0 400 60" className="h-14 w-full" fill="none" aria-hidden="true">
          <path
            className="lp-ecg-path"
            d="M0,30 L60,30 L75,30 L82,10 L90,50 L98,8 L106,52 L114,30 L140,30 L160,30 L172,30 L178,18 L184,42 L190,14 L196,46 L202,30 L230,30 L260,30 L272,30 L278,20 L284,40 L290,16 L296,44 L302,30 L330,30 L370,30 L400,30"
            stroke="var(--color-navy)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* readings */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Heart Rate', val: HR_SEQ[idx],   unit: 'bpm', color: 'text-critical' },
          { label: 'SpO₂',       val: SPO2_SEQ[idx], unit: '%',   color: 'text-normal'   },
          { label: 'Temp',       val: TEMP_SEQ[idx], unit: '°C',  color: 'text-warning'  },
        ].map(({ label, val, unit, color }) => (
          <div key={label} className="rounded-xl border border-card-border bg-surface p-2.5 text-center">
            <div className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-text-muted">{label}</div>
            <div className={`text-lg font-bold lp-tick ${color}`}>{val}</div>
            <div className="text-[10px] text-text-subtle">{unit}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════
   MAIN PAGE — hero only, full viewport, no scroll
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
    const onScroll = () => setNavScrolled(window.scrollY > 20);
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

      {/* ══════════ NAVBAR ══════════ */}
      <header
        className={`relative z-50 shrink-0 transition-all duration-300 ${navScrolled ? 'lp-nav-scrolled' : ''}`}
        style={{ background: navScrolled ? undefined : 'transparent' }}
      >
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          {/* logo */}
          <div className="flex items-center gap-2.5 lp-eyebrow">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-navy shadow-md">
              <svg className="h-5 w-5 text-on-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <span className="lp-ring absolute inset-0 rounded-xl border-2 border-navy opacity-60" aria-hidden="true" />
            </div>
            <span className="text-lg font-bold tracking-tight text-text-primary">
              Medi<span className="text-navy">Care</span>
            </span>
          </div>

          {/* right actions — slide in from right */}
          <div
            className="flex items-center gap-3"
            style={{ animation: 'lp-fade-up 0.55s ease 0.15s both' }}
          >
            <ThemeToggle />
            <Link
              href="/login"
              className="rounded-xl border border-card-border bg-card-bg px-4 py-2 text-sm font-semibold text-text-primary shadow-xs backdrop-blur-sm transition-all hover:border-navy hover:text-navy"
            >
              Log In
            </Link>
            <Link
              href="/login"
              className="rounded-xl bg-navy px-4 py-2 text-sm font-semibold text-on-brand shadow-sm transition-all hover:opacity-90 hover:-translate-y-0.5"
            >
              Sign Up
            </Link>
          </div>
        </nav>
      </header>

      {/* ══════════ HERO ══════════ */}
      <section className="relative z-10 flex flex-1 items-center px-6 lg:px-10">
        <div className="mx-auto w-full max-w-7xl">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">

            {/* LEFT — copy */}
            <div className="space-y-6">

              {/* eyebrow badge — slides in from left */}
              <div className="lp-eyebrow inline-flex items-center gap-2 rounded-full border border-card-border bg-card-bg px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-text-secondary shadow-xs backdrop-blur-sm">
                <span className="lp-heartbeat inline-block h-2 w-2 rounded-full bg-normal" />
                Healthcare Monitoring Platform
              </div>

              {/* headline — each word animates in */}
              <h1 className="text-4xl font-bold leading-tight tracking-tight text-text-primary sm:text-5xl lg:text-[3.25rem]">
                {['Real-time', 'care.'].map((w, i) => (
                  <span
                    key={w}
                    className="lp-word mr-3"
                    style={{ animationDelay: `${0.1 + i * 0.12}s` }}
                  >{w}</span>
                ))}
                <br />
                <span className="lp-shimmer-text" style={{ animation: 'lp-shimmer 3.5s linear 0.6s infinite, lp-fade-up 0.5s ease 0.5s both' }}>
                  One unified view.
                </span>
              </h1>

              {/* sub */}
              <p className="lp-sub max-w-lg text-base leading-relaxed text-text-secondary lg:text-lg">
                MediCare streams live vitals from IoT devices directly to your clinical workspace — heart rate, SpO₂, temperature — with instant threshold alerts and role-based dashboards built for every member of the care team.
              </p>

              {/* CTA */}
              <div className="lp-cta flex flex-wrap gap-3">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-xl bg-navy px-6 py-3 text-sm font-semibold text-on-brand shadow-md transition-all hover:opacity-90 hover:shadow-lg hover:-translate-y-0.5"
                >
                  Get Started
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
              </div>

              {/* trust badges */}
              <div className="lp-badges flex flex-wrap gap-5">
                {[
                  { icon: '⚡', label: '< 2s Alert Latency' },
                  { icon: '🔒', label: 'Role-Based Access' },
                  { icon: '📡', label: 'IoT Device Ready' },
                ].map((b) => (
                  <span key={b.label} className="flex items-center gap-1.5 text-xs font-medium text-text-muted">
                    <span>{b.icon}</span> {b.label}
                  </span>
                ))}
              </div>

              {/* mini stats — each bounces gently */}
              <div className="lp-stats flex flex-wrap gap-6 border-t border-card-border pt-5">
                {[
                  { value: 10000, suffix: '+', label: 'Patients Monitored', color: 'text-navy' },
                  { value: 99, suffix: '.9%', label: 'Uptime', color: 'text-normal' },
                  { value: 3, suffix: '', label: 'Role Dashboards', color: 'text-warning' },
                ].map((s, i) => (
                  <div key={s.label} className="lp-stat" style={{ animationDelay: `${i * 0.4}s` }}>
                    <div className={`text-2xl font-bold tracking-tight ${s.color}`}>
                      <AnimatedNumber target={s.value} suffix={s.suffix} />
                    </div>
                    <p className="text-xs text-text-muted">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT — live vitals + random alert pills */}
            <div className="relative flex justify-center lg:justify-end">
              {/* glow */}
              <div
                className="pointer-events-none absolute inset-0 -z-10 rounded-full opacity-20 blur-3xl"
                style={{ background: 'radial-gradient(circle, var(--color-navy) 0%, transparent 70%)' }}
                aria-hidden="true"
              />

              <div className="relative" style={{ animation: 'lp-fade-up 0.7s ease 0.3s both' }}>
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

