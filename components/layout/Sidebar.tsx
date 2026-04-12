/**
 * Sidebar Component - D3 Healthcare Design System
 * Role-based navigation sidebar with responsive behavior
 * Desktop: Collapsible | Mobile: Hamburger slide-in
 */

'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import { LiveIndicator } from '@/components/layout/LiveIndicator';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { useSocketStore } from '@/lib/stores/socketStore';


export interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: string | number;
}

export interface SidebarProps {
  role: 'doctor' | 'patient' | 'admin';
  isOpen?: boolean;
  onClose?: () => void;
  onLogout?: () => void;
  userName?: string;
}

const roleNavigation: Record<'doctor' | 'patient' | 'admin', NavItem[]> = {
  doctor: [
    {
      label: 'Dashboard',
      href: '/doctor/dashboard',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
    },
    {
      label: 'Patients',
      href: '/doctor/patients',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
    },
    {
      label: 'Reports',
      href: '/doctor/reports',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
    },
    {
      label: 'Settings',
      href: '/doctor/settings',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
  ],
  patient: [
    {
      label: 'Dashboard',
      href: '/patient/dashboard',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
    },
    {
      label: 'My Health',
      href: '/patient/my-health',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      ),
    },
    {
      label: 'Settings',
      href: '/patient/settings',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
  ],
  admin: [
    {
      label: 'Dashboard',
      href: '/admin/dashboard',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
    },
    {
      label: 'Users',
      href: '/admin/users',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
    },
    {
      label: 'Assignments',
      href: '/admin/assignments',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
    },
    {
      label: 'Devices',
      href: '/admin/devices',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
        </svg>
      ),
    },
    {
      label: 'Settings',
      href: '/admin/settings',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      label: 'Audit Logs',
      href: '/admin/audit-logs',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
    },
  ],
};

export const Sidebar: React.FC<SidebarProps> = ({ role, isOpen = true, onClose, onLogout, userName }) => {
  const pathname = usePathname();
  const navItems = roleNavigation[role];
  const { isConnected } = useSocketStore();

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-full bg-surface border-r border-card-border transition-all duration-300',
          'flex flex-col shadow-lg relative overflow-hidden',
          'lg:sticky lg:top-0 lg:z-0 lg:h-screen lg:shrink-0 lg:w-64',
          // Mobile
          isOpen ? 'translate-x-0 w-64' : '-translate-x-full',
          'lg:translate-x-0'
        )}
      >
        {/* Decorative healthcare background pattern */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
          <svg
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 256 700"
            preserveAspectRatio="xMidYMax meet"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* ── TOP BUBBLES ── large overlapping circles bleeding off corners */}
            {/* Main big bubble — top right bleeds off edge */}
            <circle cx="272" cy="-18" r="100" fill="#b9d4ee" fillOpacity="0.18" />
            {/* Second bubble overlapping, slightly inset */}
            <circle cx="240" cy="30" r="72" fill="#b9d4ee" fillOpacity="0.14" />
            {/* Accent bubble — darker, smaller, nestled inside */}
            <circle cx="252" cy="-4" r="48" fill="#455c9e" fillOpacity="0.08" />
            {/* Small satellite bubble — top right cluster */}
            <circle cx="196" cy="18" r="22" fill="#b9d4ee" fillOpacity="0.20" />
            <circle cx="212" cy="58" r="14" fill="#455c9e" fillOpacity="0.09" />
            {/* Left side small bubble — top */}
            <circle cx="-14" cy="72" r="42" fill="#b9d4ee" fillOpacity="0.10" />
            <circle cx="8" cy="44" r="20" fill="#b9d4ee" fillOpacity="0.12" />

            {/* Top-right cross accent */}
            <rect x="172" y="82" width="3" height="18" rx="1.5" fill="#455c9e" fillOpacity="0.30" />
            <rect x="164.5" y="89.5" width="18" height="3" rx="1.5" fill="#455c9e" fillOpacity="0.30" />

            {/* ── MIDDLE FLOATING BUBBLES ── fills the empty space in the nav area */}
            {/* Right side mid — large soft bubble */}
            <circle cx="248" cy="330" r="58" fill="#b9d4ee" fillOpacity="0.10" />
            <circle cx="260" cy="360" r="36" fill="#455c9e" fillOpacity="0.06" />
            {/* Left side mid */}
            <circle cx="-12" cy="290" r="50" fill="#b9d4ee" fillOpacity="0.09" />
            <circle cx="10" cy="320" r="28" fill="#455c9e" fillOpacity="0.06" />
            {/* Small scattered mid bubbles */}
            <circle cx="200" cy="240" r="18" fill="#b9d4ee" fillOpacity="0.13" />
            <circle cx="38" cy="420" r="22" fill="#b9d4ee" fillOpacity="0.11" />
            <circle cx="220" cy="450" r="14" fill="#455c9e" fillOpacity="0.07" />
            <circle cx="70" cy="490" r="10" fill="#b9d4ee" fillOpacity="0.14" />
            <circle cx="190" cy="500" r="8"  fill="#455c9e" fillOpacity="0.08" />
            {/* Tiny accent dots */}
            <circle cx="148" cy="270" r="5"  fill="#b9d4ee" fillOpacity="0.20" />
            <circle cx="108" cy="390" r="4"  fill="#455c9e" fillOpacity="0.12" />
            <circle cx="166" cy="460" r="5"  fill="#b9d4ee" fillOpacity="0.16" />
            <circle cx="44"  cy="560" r="6"  fill="#b9d4ee" fillOpacity="0.13" />

            {/* Small cross — lower left of middle zone */}
            <rect x="22" y="460" width="2.5" height="14" rx="1.25" fill="#b9d4ee" fillOpacity="0.28" />
            <rect x="15.75" y="466.75" width="14" height="2.5" rx="1.25" fill="#b9d4ee" fillOpacity="0.28" />

            {/* ── BOTTOM WAVE LAYERS ── */}
            {/* Back wave */}
            <path
              d="M-10,640 C20,610 60,590 100,600 C140,610 160,580 200,572 C230,566 250,575 270,570 L270,710 L-10,710 Z"
              fill="#b9d4ee"
              fillOpacity="0.22"
            />
            {/* Mid wave */}
            <path
              d="M-10,658 C30,638 70,622 110,630 C150,638 175,615 215,610 C238,606 255,615 270,612 L270,710 L-10,710 Z"
              fill="#b9d4ee"
              fillOpacity="0.30"
            />
            {/* Front wave */}
            <path
              d="M-10,675 C25,660 65,648 105,655 C145,662 172,644 210,640 C235,637 255,644 270,641 L270,710 L-10,710 Z"
              fill="#455c9e"
              fillOpacity="0.13"
            />
            {/* Dot texture on wave area */}
            <circle cx="48"  cy="668" r="1.8" fill="#455c9e" fillOpacity="0.18" />
            <circle cx="62"  cy="674" r="1.8" fill="#455c9e" fillOpacity="0.14" />
            <circle cx="76"  cy="666" r="1.8" fill="#455c9e" fillOpacity="0.18" />
            <circle cx="90"  cy="672" r="1.8" fill="#455c9e" fillOpacity="0.14" />
            <circle cx="104" cy="664" r="1.8" fill="#455c9e" fillOpacity="0.18" />
            <circle cx="118" cy="670" r="1.8" fill="#455c9e" fillOpacity="0.14" />
            <circle cx="132" cy="663" r="1.8" fill="#455c9e" fillOpacity="0.18" />
            <circle cx="146" cy="669" r="1.8" fill="#455c9e" fillOpacity="0.14" />
            <circle cx="160" cy="661" r="1.8" fill="#455c9e" fillOpacity="0.18" />
            <circle cx="55"  cy="680" r="1.5" fill="#b9d4ee" fillOpacity="0.28" />
            <circle cx="83"  cy="682" r="1.5" fill="#b9d4ee" fillOpacity="0.22" />
            <circle cx="111" cy="679" r="1.5" fill="#b9d4ee" fillOpacity="0.28" />
            <circle cx="139" cy="681" r="1.5" fill="#b9d4ee" fillOpacity="0.22" />
            <circle cx="167" cy="678" r="1.5" fill="#b9d4ee" fillOpacity="0.28" />
          </svg>
        </div>
        {/* Header */}
        <div className="relative z-10 flex items-center justify-between px-4 py-4 border-b border-card-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-linear-to-br from-navy to-sky flex items-center justify-center shrink-0">
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20 6h-2.18c.07-.44.18-.88.18-1.25C18 3.12 16.88 2 15.5 2c-.74 0-1.39.28-1.84.7L12 4.34 10.34 2.7C9.89 2.28 9.24 2 8.5 2 7.12 2 6 3.12 6 4.5c0 .37.11.81.18 1.25H4c-1.1 0-2 .9-2 2v3c0 .55.45 1 1 1h17c.55 0 1-.45 1-1V8c0-1.1-.9-2-2-2z"/>
                <path d="M11 13H4v6c0 1.1.9 2 2 2h5v-8zm9 0h-7v8h5c1.1 0 2-.9 2-2v-6z"/>
              </svg>
            </div>
            <span className="font-heading font-semibold text-navy dark:text-sky text-lg">D3 Healthcare</span>
          </div>

          {/* Mobile Close Button */}
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 hover:bg-sky-pale dark:hover:bg-white/5 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5 text-text-muted dark:text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Navigation */}
        <nav className="relative z-10 flex-1 overflow-y-auto p-4 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200',
                  'hover:bg-sky-pale dark:hover:bg-white/5 group relative',
                  isActive && 'bg-sky dark:bg-sky/20 text-navy dark:text-sky font-medium shadow-sm',
                  !isActive && 'text-text-secondary dark:text-slate-300'
                )}
              >
                <span className={cn('shrink-0', isActive && 'text-navy dark:text-sky')}>
                  {item.icon}
                </span>
                <span className="flex-1">{item.label}</span>
                {item.badge && (
                  <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-critical text-white">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="relative z-10 p-3 border-t border-card-border space-y-2">
          {/* User info card */}
          {userName && (
            <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl border border-card-border dark:border-slate/40 bg-transparent">
              <div className="w-9 h-9 rounded-full bg-sky flex items-center justify-center shrink-0">
                <span className="text-navy font-bold text-sm">{userName.charAt(0).toUpperCase()}</span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-text-primary dark:text-slate-100 truncate">{userName}</p>
                <p className="text-xs text-text-muted dark:text-slate-400 capitalize">{role}</p>
              </div>
            </div>
          )}

          {/* Theme toggle + Live indicator — 2-column grid */}
          <div className="grid grid-cols-2 gap-2">
            {/* Theme toggle card */}
            <ThemeToggle variant="card" />

            {/* Live indicator card */}
            <div className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-card-border dark:border-slate/40 bg-transparent">
              <LiveIndicator isConnected={isConnected} />
            </div>
          </div>

          {/* Logout card */}
          {onLogout && (
            <button
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-2.5 px-3 py-2.5 rounded-xl border border-card-border dark:border-slate/40 bg-transparent text-critical hover:bg-critical/10 hover:border-critical/30 transition-colors text-sm font-medium"
            >
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Logout
            </button>
          )}
        </div>
      </aside>
    </>
  );
};

Sidebar.displayName = 'Sidebar';
