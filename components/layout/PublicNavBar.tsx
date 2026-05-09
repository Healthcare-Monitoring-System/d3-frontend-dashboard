'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { buildLoginPageHref } from '@/lib/auth/login';

interface PublicNavBarProps {
  /** Highlight which button is "active" based on current page */
  activePage?: 'login' | 'home';
  /** Enable the scroll-glassmorphism effect (landing page only) */
  scrollGlass?: boolean;
  /** Extra classes applied to the <header> element */
  className?: string;
}

export function PublicNavBar({
  activePage = 'home',
  scrollGlass = false,
  className = '',
}: PublicNavBarProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!scrollGlass) return;
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [scrollGlass]);

  return (
    <header
      className={`relative z-50 shrink-0 transition-all duration-300 ${scrollGlass && scrolled ? 'lp-nav-scrolled' : ''} ${className}`}
      style={{ background: 'transparent' }}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">

        {/* ── Logo ── */}
        <Link
          href="/"
          className="flex items-center gap-2.5 no-underline"
          style={{ animation: 'lp-slide-left 0.5s ease 0.05s both' }}
        >
          <div
            className="relative flex h-9 w-9 items-center justify-center rounded-xl shadow-md"
            style={{ background: 'var(--color-navy)' }}
          >
            <svg
              className="h-5 w-5 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
            <span
              className="lp-ring absolute inset-0 rounded-xl border-2"
              style={{ borderColor: 'var(--color-navy)' }}
              aria-hidden="true"
            />
          </div>
          <span
            className="text-lg font-bold tracking-tight"
            style={{ color: 'var(--color-text-primary)' }}
          >
            Medi<span style={{ color: 'var(--color-navy)' }}>Pulse</span>
          </span>
        </Link>

        {/* ── Right actions ── */}
        <div
          className="flex items-center gap-2.5"
          style={{ animation: 'lp-fade-in 0.5s ease 0.2s both' }}
        >
          <ThemeToggle />

          <Link
            href={buildLoginPageHref('/admin/dashboard')}
            className="rounded-xl border px-4 py-2 text-sm font-semibold shadow-xs backdrop-blur-sm transition-all duration-200"
            style={{
              borderColor: activePage === 'login'
                ? 'var(--color-navy)'
                : 'var(--color-card-border)',
              background: 'var(--color-card-bg)',
              color: activePage === 'login'
                ? 'var(--color-navy)'
                : 'var(--color-text-primary)',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.borderColor = 'var(--color-navy)';
              (e.currentTarget as HTMLElement).style.color = 'var(--color-navy)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.borderColor =
                activePage === 'login' ? 'var(--color-navy)' : 'var(--color-card-border)';
              (e.currentTarget as HTMLElement).style.color =
                activePage === 'login' ? 'var(--color-login)' : 'var(--color-text-primary)';
            }}
          >
            Log In
          </Link>

          <Link
            href={buildLoginPageHref('/admin/dashboard')}
            className="rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:opacity-90 hover:-translate-y-px"
            style={{
              background: 'var(--color-navy)',
            }}
          >
            Get Started
          </Link>
        </div>
      </nav>
    </header>
  );
}
