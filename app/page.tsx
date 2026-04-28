'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Link from 'next/link';
import { ThemeToggle } from '@/components/layout/ThemeToggle';

/* ─── Intersection-observer reveal hook ─── */
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.lp-reveal');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

/* ─── Animated counter ─── */
function AnimatedNumber({ target, suffix = '', duration = 1800 }: { target: number; suffix?: string; duration?: number }) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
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
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [target, duration]);

  return <span ref={ref}>{val.toLocaleString()}{suffix}</span>;
}

/* ─── Live vitals mock display ─── */
const VITAL_SEQUENCES = {
  hr:   [88, 91, 87, 93, 89, 86, 92, 95, 88],
  spo2: [97, 97, 96, 98, 97, 97, 96, 98, 97],
  temp: [37.1, 37.2, 37.1, 37.3, 37.1, 37.2, 37.0, 37.2, 37.1],
};

function LiveVitalsCard() {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % VITAL_SEQUENCES.hr.length), 1600);
    return () => clearInterval(t);
  }, []);

  const hr   = VITAL_SEQUENCES.hr[idx];
  const spo2 = VITAL_SEQUENCES.spo2[idx];
  const temp = VITAL_SEQUENCES.temp[idx];

  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-card-border bg-card-bg p-5 shadow-lg backdrop-blur-sm lp-float"
      style={{ minWidth: 260 }}
    >
      {/* Live badge */}
      <div className="mb-4 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-widest text-text-muted">Patient P001 — Live</span>
        <span className="flex items-center gap-1.5 rounded-full bg-normal-bg px-2.5 py-1 text-xs font-semibold text-normal">
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-normal" />
          Live
        </span>
      </div>

      {/* ECG line */}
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

      {/* Vital readings */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-card-border bg-surface p-2.5 text-center">
          <div className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-text-muted">Heart Rate</div>
          <div className="text-lg font-bold text-critical lp-tick">{hr}</div>
          <div className="text-[10px] text-text-subtle">bpm</div>
        </div>
        <div className="rounded-xl border border-card-border bg-surface p-2.5 text-center">
          <div className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-text-muted">SpO₂</div>
          <div className="text-lg font-bold text-normal lp-tick">{spo2}</div>
          <div className="text-[10px] text-text-subtle">%</div>
        </div>
        <div className="rounded-xl border border-card-border bg-surface p-2.5 text-center">
          <div className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-text-muted">Temp</div>
          <div className="text-lg font-bold text-warning lp-tick">{temp}</div>
          <div className="text-[10px] text-text-subtle">°C</div>
        </div>
      </div>
    </div>
  );
}

/* ─── Feature card data ─── */
const FEATURES = [
  {
    icon: (
      <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    ),
    title: 'Real-Time Vital Monitoring',
    desc: 'Stream heart rate, SpO₂, and temperature directly from IoT devices with sub-2-second latency. Every reading is charted, stored, and instantly accessible.',
    badge: 'Live Data',
    badgeColor: 'bg-critical-bg text-critical',
  },
  {
    icon: (
      <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
          d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
      </svg>
    ),
    title: 'Intelligent Alert System',
    desc: 'Threshold-driven alerts escalate automatically — critical cases trigger audio, on-screen banners, and email notifications simultaneously.',
    badge: 'Instant',
    badgeColor: 'bg-warning-bg text-warning',
  },
  {
    icon: (
      <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
    title: 'Role-Based Dashboards',
    desc: 'Separate, purpose-built interfaces for doctors, patients, and administrators. Each role sees exactly what they need — nothing more, nothing less.',
    badge: '3 Roles',
    badgeColor: 'bg-normal-bg text-normal',
  },
  {
    icon: (
      <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
          d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    title: 'Clinical Reports & PDF Export',
    desc: 'Generate weekly summaries, cardiac assessments, and monthly reviews at a click. Download pixel-perfect PDF reports for every patient.',
    badge: 'PDF Ready',
    badgeColor: 'bg-sky-pale text-sky-dark',
  },
];

/* ─── Steps data ─── */
const STEPS = [
  {
    num: '01',
    title: 'Connect IoT Devices',
    desc: 'Pair any compatible heart rate, SpO₂, temperature, or multi-sensor device to the patient record in under a minute.',
  },
  {
    num: '02',
    title: 'Monitor in Real Time',
    desc: 'Live charts update every two seconds over Socket.IO. Doctors and nurses track multiple patients simultaneously on one screen.',
  },
  {
    num: '03',
    title: 'Receive Instant Alerts',
    desc: 'When a vital crosses a configured threshold, the entire care team is notified simultaneously — on-screen, by sound, and by email.',
  },
];

/* ─── Main page ─── */
export default function LandingPage() {
  const navRef = useRef<HTMLElement>(null);
  const [navScrolled, setNavScrolled] = useState(false);

  useReveal();

  useEffect(() => {
    const onScroll = () => setNavScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToFeatures = useCallback(() => {
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ background: 'var(--background)', color: 'var(--foreground)' }}>

      {/* ── Ambient background bubbles (reuse global classes) ── */}
      <div className="ui-bg-bubble ui-bg-bubble-1" aria-hidden="true" />
      <div className="ui-bg-bubble ui-bg-bubble-2" aria-hidden="true" />
      <div className="ui-bg-bubble ui-bg-bubble-3" aria-hidden="true" />

      {/* ════════════════════════════════
          NAVIGATION
      ════════════════════════════════ */}
      <header
        ref={navRef}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${navScrolled ? 'lp-nav-scrolled' : ''}`}
        style={{ background: navScrolled ? undefined : 'transparent' }}
      >
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-navy shadow-md">
              <svg className="h-5 w-5 text-on-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              {/* pulsing ring */}
              <span className="lp-ring absolute inset-0 rounded-xl border-2 border-navy opacity-60" aria-hidden="true" />
            </div>
            <span className="text-lg font-bold tracking-tight text-text-primary">Medi<span className="text-navy">Care</span></span>
          </div>

          {/* Nav links (desktop) */}
          <div className="hidden items-center gap-7 text-sm font-medium text-text-secondary md:flex">
            <button onClick={scrollToFeatures} className="transition-colors hover:text-navy">Features</button>
            <a href="#how-it-works" className="transition-colors hover:text-navy">How It Works</a>
            <a href="#stats" className="transition-colors hover:text-navy">Platform</a>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/login"
              className="rounded-xl border border-card-border bg-card-bg px-4 py-2 text-sm font-semibold text-text-primary shadow-xs backdrop-blur-sm transition-all hover:border-navy hover:text-navy"
            >
              Log In
            </Link>
          </div>
        </nav>
      </header>

      {/* ════════════════════════════════
          HERO
      ════════════════════════════════ */}
      <section className="relative flex min-h-screen items-center px-6 pt-24 pb-16 lg:px-10">
        <div className="mx-auto w-full max-w-7xl">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">

            {/* Left — copy */}
            <div className="space-y-7">
              {/* Eyebrow */}
              <div className="lp-reveal lp-delay-1 inline-flex items-center gap-2 rounded-full border border-card-border bg-card-bg px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-text-secondary shadow-xs backdrop-blur-sm">
                <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-normal" />
                Healthcare Monitoring Platform
              </div>

              {/* Headline */}
              <h1 className="lp-reveal lp-delay-2 text-4xl font-bold leading-tight tracking-tight text-text-primary sm:text-5xl lg:text-[3.4rem]">
                Real-time care.<br />
                <span className="lp-shimmer-text">One unified view.</span>
              </h1>

              {/* Subtext */}
              <p className="lp-reveal lp-delay-3 max-w-lg text-base leading-relaxed text-text-secondary lg:text-lg">
                MediCare streams live vitals from IoT devices directly to your clinical workspace — heart rate, SpO₂, temperature — with instant threshold alerts and role-based dashboards built for every member of the care team.
              </p>

              {/* CTAs */}
              <div className="lp-reveal lp-delay-4 flex flex-wrap gap-3">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-xl bg-navy px-6 py-3 text-sm font-semibold text-on-brand shadow-md transition-all hover:opacity-90 hover:shadow-lg hover:-translate-y-0.5"
                >
                  Get Started
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
                <button
                  onClick={scrollToFeatures}
                  className="inline-flex items-center gap-2 rounded-xl border border-card-border bg-card-bg px-6 py-3 text-sm font-semibold text-text-primary shadow-xs backdrop-blur-sm transition-all hover:border-navy hover:text-navy"
                >
                  Explore Features
                </button>
              </div>

              {/* Trust badges */}
              <div className="lp-reveal lp-delay-5 flex flex-wrap gap-4 pt-1">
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
            </div>

            {/* Right — animated vitals card + floating decorations */}
            <div className="relative flex justify-center lg:justify-end">
              {/* Decorative ring glow */}
              <div
                className="absolute inset-0 -z-10 rounded-full opacity-20 blur-3xl"
                style={{ background: 'radial-gradient(circle, var(--color-navy) 0%, transparent 70%)' }}
                aria-hidden="true"
              />

              {/* Secondary float card */}
              <div className="absolute -top-8 -left-8 z-10 hidden rounded-2xl border border-card-border bg-card-bg p-3.5 shadow-md backdrop-blur-sm lp-float-slow lg:block">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-critical-bg">
                    <svg className="h-4 w-4 text-critical" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-critical">Critical Alert</p>
                    <p className="text-[10px] text-text-muted">HR 131 bpm — P001</p>
                  </div>
                </div>
              </div>

              {/* Main vitals card */}
              <LiveVitalsCard />

              {/* Status badge float */}
              <div className="absolute -bottom-6 -right-4 z-10 hidden rounded-2xl border border-card-border bg-card-bg p-3.5 shadow-md backdrop-blur-sm lp-float lg:block">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-normal-bg">
                    <svg className="h-4 w-4 text-normal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-normal">4 Devices Online</p>
                    <p className="text-[10px] text-text-muted">All sensors active</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Scroll cue */}
          <div className="mt-16 flex justify-center">
            <button
              onClick={scrollToFeatures}
              className="flex flex-col items-center gap-1 text-xs text-text-subtle transition-colors hover:text-navy"
              aria-label="Scroll to features"
            >
              <svg className="h-5 w-5 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════
          STATS BAR
      ════════════════════════════════ */}
      <section id="stats" className="relative z-10 border-y border-card-border bg-card-bg/80 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {[
              { value: 10000, suffix: '+', label: 'Patients Monitored', color: 'text-navy' },
              { value: 999,  suffix: '/‰', label: 'Platform Uptime',    color: 'text-normal' },
              { value: 2,    suffix: 's',  label: 'Alert Latency',       color: 'text-warning' },
              { value: 3,    suffix: '',   label: 'Role Dashboards',      color: 'text-critical' },
            ].map((s, i) => (
              <div key={s.label} className={`lp-reveal lp-delay-${i + 1} text-center`}>
                <div className={`text-4xl font-bold tracking-tight lg:text-5xl ${s.color}`}>
                  {i === 1 ? (
                    <span>99.9<span className="text-2xl">%</span></span>
                  ) : i === 2 ? (
                    <span>&lt;&nbsp;<AnimatedNumber target={s.value} suffix={s.suffix} /></span>
                  ) : (
                    <AnimatedNumber target={s.value} suffix={s.suffix} />
                  )}
                </div>
                <p className="mt-1.5 text-sm font-medium text-text-muted">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════
          FEATURES
      ════════════════════════════════ */}
      <section id="features" className="relative z-10 px-6 py-24 lg:px-10">
        <div className="mx-auto max-w-7xl">
          {/* Section header */}
          <div className="lp-reveal mb-14 text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-navy">Platform Capabilities</p>
            <h2 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
              Everything your care team needs
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-text-secondary">
              Designed around clinical workflows — not the other way around. Every feature has a purpose.
            </p>
          </div>

          {/* Grid */}
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {FEATURES.map((f, i) => (
              <div
                key={f.title}
                className={`lp-reveal lp-delay-${i + 1} group rounded-2xl border border-card-border bg-card-bg p-6 shadow-sm backdrop-blur-sm transition-all hover:-translate-y-1 hover:shadow-md`}
              >
                <div className="mb-4 flex items-start justify-between">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-2xl text-navy"
                    style={{ background: 'var(--color-sky-pale)' }}
                  >
                    {f.icon}
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${f.badgeColor}`}>
                    {f.badge}
                  </span>
                </div>
                <h3 className="mb-2 font-semibold text-text-primary">{f.title}</h3>
                <p className="text-sm leading-relaxed text-text-secondary">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════
          HOW IT WORKS
      ════════════════════════════════ */}
      <section
        id="how-it-works"
        className="relative z-10 border-t border-card-border px-6 py-24 lg:px-10"
        style={{ background: 'var(--color-surface-muted)' }}
      >
        <div className="mx-auto max-w-7xl">
          {/* Section header */}
          <div className="lp-reveal mb-14 text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-navy">Getting Started</p>
            <h2 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
              Up and monitoring in three steps
            </h2>
          </div>

          {/* Steps */}
          <div className="relative grid gap-8 md:grid-cols-3">
            {/* Connecting line (desktop) */}
            <div
              className="absolute top-8 left-[calc(16.6%+1rem)] right-[calc(16.6%+1rem)] hidden h-px md:block"
              style={{ background: 'var(--color-divider)' }}
              aria-hidden="true"
            />

            {STEPS.map((step, i) => (
              <div key={step.num} className={`lp-reveal lp-delay-${i + 1} relative flex flex-col items-center text-center`}>
                {/* Circle */}
                <div className="relative z-10 mb-6 flex h-16 w-16 items-center justify-center rounded-full border-2 border-navy bg-card-bg shadow-md backdrop-blur-sm">
                  <span className="text-lg font-bold text-navy">{step.num}</span>
                  {/* outer ring */}
                  <span className="absolute inset-0 rounded-full border border-navy opacity-30" style={{ transform: 'scale(1.3)' }} aria-hidden="true" />
                </div>
                <h3 className="mb-2 font-semibold text-text-primary">{step.title}</h3>
                <p className="text-sm leading-relaxed text-text-secondary">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════
          ROLES OVERVIEW
      ════════════════════════════════ */}
      <section className="relative z-10 px-6 py-24 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="lp-reveal mb-14 text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-navy">Who It&apos;s Built For</p>
            <h2 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">A dashboard for every role</h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                role: 'Doctor',
                color: 'from-navy to-sky-dark',
                icon: (
                  <svg className="h-8 w-8 text-on-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                ),
                points: ['Live patient list with risk triage', 'Per-patient vital charts & history', 'Downloadable clinical reports'],
              },
              {
                role: 'Patient',
                color: 'from-normal to-teal-500',
                icon: (
                  <svg className="h-8 w-8 text-on-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                ),
                points: ['Personal vitals and health trends', 'Assigned device status', 'Alert history and care summary'],
              },
              {
                role: 'Admin',
                color: 'from-slate to-slate-light',
                icon: (
                  <svg className="h-8 w-8 text-on-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                ),
                points: ['User & device management', 'Platform-wide alert thresholds', 'Full audit log'],
              },
            ].map((r, i) => (
              <div key={r.role} className={`lp-reveal lp-delay-${i + 1} overflow-hidden rounded-2xl border border-card-border bg-card-bg shadow-sm backdrop-blur-sm`}>
                {/* Color header */}
                <div className={`flex items-center gap-4 bg-linear-to-br ${r.color} p-6`}>
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 shadow-inner">
                    {r.icon}
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-white/80">Role</p>
                    <h3 className="text-xl font-bold text-on-brand">{r.role}</h3>
                  </div>
                </div>
                {/* Points */}
                <ul className="space-y-3 p-5">
                  {r.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5 text-sm text-text-secondary">
                      <svg className="mt-0.5 h-4 w-4 shrink-0 text-normal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════
          CTA SECTION
      ════════════════════════════════ */}
      <section className="relative z-10 overflow-hidden border-t border-card-border px-6 py-24 lg:px-10">
        {/* Glow backdrop */}
        <div
          className="pointer-events-none absolute inset-0 -z-10 opacity-30"
          style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 50%, var(--color-navy) 0%, transparent 65%)' }}
          aria-hidden="true"
        />

        <div className="mx-auto max-w-3xl text-center">
          <div className="lp-reveal">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-navy">Ready to start?</p>
            <h2 className="mb-6 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl lg:text-5xl">
              Better patient outcomes start with better visibility.
            </h2>
            <p className="mx-auto mb-10 max-w-xl text-base leading-relaxed text-text-secondary">
              Sign in now and access your clinical dashboard — whether you&apos;re monitoring a ward, checking your own health data, or managing the whole platform.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-navy px-8 py-3.5 text-sm font-semibold text-on-brand shadow-md transition-all hover:opacity-90 hover:shadow-lg hover:-translate-y-0.5"
              >
                Sign In to MediCare
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════
          FOOTER
      ════════════════════════════════ */}
      <footer className="relative z-10 border-t border-card-border px-6 py-8 lg:px-10" style={{ background: 'var(--color-surface-alt)' }}>
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-sm text-text-muted sm:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-navy">
              <svg className="h-3.5 w-3.5 text-on-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <span className="font-semibold text-text-primary">MediCare</span>
          </div>
          <p>© {new Date().getFullYear()} MediCare Monitoring System. All rights reserved.</p>
          <Link href="/login" className="transition-colors hover:text-navy">Sign In →</Link>
        </div>
      </footer>
    </div>
  );
}
