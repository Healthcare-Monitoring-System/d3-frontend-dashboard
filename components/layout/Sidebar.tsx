/**
 * Sidebar Component - MediCare Design System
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
  icon?: React.ReactNode;
  badge?: string | number;
}

export interface SidebarProps {
  role: 'doctor' | 'patient' | 'admin';
  isOpen?: boolean;
  onClose?: () => void;
  onLogout?: () => void;
  userName?: string;
}

export const roleNavigation: Record<'doctor' | 'patient' | 'admin', NavItem[]> = {
  doctor: [
    { label: 'Dashboard', href: '/doctor/dashboard' },
    { label: 'Patients',  href: '/doctor/patients'  },
    { label: 'Reports',   href: '/doctor/reports'   },
    { label: 'Settings',  href: '/doctor/settings'  },
  ],
  patient: [
    { label: 'Dashboard', href: '/patient/dashboard' },
    { label: 'My Health', href: '/patient/my-health'  },
    { label: 'Settings',  href: '/patient/settings'  },
  ],
  admin: [
    { label: 'Dashboard',  href: '/admin/dashboard'   },
    { label: 'Users',       href: '/admin/users'        },
    { label: 'Assignments', href: '/admin/assignments'  },
    { label: 'Devices',     href: '/admin/devices'      },
    { label: 'Settings',    href: '/admin/settings'     },
    { label: 'Audit Logs',  href: '/admin/audit-logs'   },
  ],
};

export const Sidebar: React.FC<SidebarProps> = (props) => {
  const { role, onClose, onLogout, userName } = props;
  const pathname = usePathname();
  const navItems = roleNavigation[role];
  const { isConnected } = useSocketStore();

  return (
      <aside
        className="hidden lg:flex flex-col sticky top-0 h-screen w-64 shrink-0 ui-shell-sidebar relative overflow-hidden"
      >
        {/* Decorative healthcare background pattern */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
          <svg
            className="absolute inset-0 w-full h-full hidden"
            viewBox="0 0 256 700"
            preserveAspectRatio="xMidYMax meet"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* ── TOP BUBBLES ── large overlapping circles bleeding off corners */}
            {/* Main big bubble — top right bleeds off edge */}
            <circle cx="272" cy="-18" r="100" fill="var(--color-decorative-sky)" fillOpacity="0.18" />
            {/* Second bubble overlapping, slightly inset */}
            <circle cx="240" cy="30" r="72" fill="var(--color-decorative-sky)" fillOpacity="0.14" />
            {/* Accent bubble — darker, smaller, nestled inside */}
            <circle cx="252" cy="-4" r="48" fill="var(--color-decorative-navy)" fillOpacity="0.08" />
            {/* Small satellite bubble — top right cluster */}
            <circle cx="196" cy="18" r="22" fill="var(--color-decorative-sky)" fillOpacity="0.20" />
            <circle cx="212" cy="58" r="14" fill="var(--color-decorative-navy)" fillOpacity="0.09" />
            {/* Left side small bubble — top */}
            <circle cx="-14" cy="72" r="42" fill="var(--color-decorative-sky)" fillOpacity="0.10" />
            <circle cx="8" cy="44" r="20" fill="var(--color-decorative-sky)" fillOpacity="0.12" />

            {/* Top-right cross accent */}
            <rect x="172" y="82" width="3" height="18" rx="1.5" fill="var(--color-decorative-navy)" fillOpacity="0.30" />
            <rect x="164.5" y="89.5" width="18" height="3" rx="1.5" fill="var(--color-decorative-navy)" fillOpacity="0.30" />

            {/* ── MIDDLE FLOATING BUBBLES ── fills the empty space in the nav area */}
            {/* Right side mid — large soft bubble */}
            <circle cx="248" cy="330" r="58" fill="var(--color-decorative-sky)" fillOpacity="0.10" />
            <circle cx="260" cy="360" r="36" fill="var(--color-decorative-navy)" fillOpacity="0.06" />
            {/* Left side mid */}
            <circle cx="-12" cy="290" r="50" fill="var(--color-decorative-sky)" fillOpacity="0.09" />
            <circle cx="10" cy="320" r="28" fill="var(--color-decorative-navy)" fillOpacity="0.06" />
            {/* Small scattered mid bubbles */}
            <circle cx="200" cy="240" r="18" fill="var(--color-decorative-sky)" fillOpacity="0.13" />
            <circle cx="38" cy="420" r="22" fill="var(--color-decorative-sky)" fillOpacity="0.11" />
            <circle cx="220" cy="450" r="14" fill="var(--color-decorative-navy)" fillOpacity="0.07" />
            <circle cx="70" cy="490" r="10" fill="var(--color-decorative-sky)" fillOpacity="0.14" />
            <circle cx="190" cy="500" r="8"  fill="var(--color-decorative-navy)" fillOpacity="0.08" />
            {/* Tiny accent dots */}
            <circle cx="148" cy="270" r="5"  fill="var(--color-decorative-sky)" fillOpacity="0.20" />
            <circle cx="108" cy="390" r="4"  fill="var(--color-decorative-navy)" fillOpacity="0.12" />
            <circle cx="166" cy="460" r="5"  fill="var(--color-decorative-sky)" fillOpacity="0.16" />
            <circle cx="44"  cy="560" r="6"  fill="var(--color-decorative-sky)" fillOpacity="0.13" />

            {/* Small cross — lower left of middle zone */}
            <rect x="22" y="460" width="2.5" height="14" rx="1.25" fill="var(--color-decorative-sky)" fillOpacity="0.28" />
            <rect x="15.75" y="466.75" width="14" height="2.5" rx="1.25" fill="var(--color-decorative-sky)" fillOpacity="0.28" />

            {/* ── BOTTOM WAVE LAYERS ── */}
            {/* Back wave */}
            <path
              d="M-10,640 C20,610 60,590 100,600 C140,610 160,580 200,572 C230,566 250,575 270,570 L270,710 L-10,710 Z"
              fill="var(--color-decorative-sky)"
              fillOpacity="0.22"
            />
            {/* Mid wave */}
            <path
              d="M-10,658 C30,638 70,622 110,630 C150,638 175,615 215,610 C238,606 255,615 270,612 L270,710 L-10,710 Z"
              fill="var(--color-decorative-sky)"
              fillOpacity="0.30"
            />
            {/* Front wave */}
            <path
              d="M-10,675 C25,660 65,648 105,655 C145,662 172,644 210,640 C235,637 255,644 270,641 L270,710 L-10,710 Z"
              fill="var(--color-decorative-navy)"
              fillOpacity="0.13"
            />
            {/* Dot texture on wave area */}
            <circle cx="48"  cy="668" r="1.8" fill="var(--color-decorative-navy)" fillOpacity="0.18" />
            <circle cx="62"  cy="674" r="1.8" fill="var(--color-decorative-navy)" fillOpacity="0.14" />
            <circle cx="76"  cy="666" r="1.8" fill="var(--color-decorative-navy)" fillOpacity="0.18" />
            <circle cx="90"  cy="672" r="1.8" fill="var(--color-decorative-navy)" fillOpacity="0.14" />
            <circle cx="104" cy="664" r="1.8" fill="var(--color-decorative-navy)" fillOpacity="0.18" />
            <circle cx="118" cy="670" r="1.8" fill="var(--color-decorative-navy)" fillOpacity="0.14" />
            <circle cx="132" cy="663" r="1.8" fill="var(--color-decorative-navy)" fillOpacity="0.18" />
            <circle cx="146" cy="669" r="1.8" fill="var(--color-decorative-navy)" fillOpacity="0.14" />
            <circle cx="160" cy="661" r="1.8" fill="var(--color-decorative-navy)" fillOpacity="0.18" />
            <circle cx="55"  cy="680" r="1.5" fill="var(--color-decorative-sky)" fillOpacity="0.28" />
            <circle cx="83"  cy="682" r="1.5" fill="var(--color-decorative-sky)" fillOpacity="0.22" />
            <circle cx="111" cy="679" r="1.5" fill="var(--color-decorative-sky)" fillOpacity="0.28" />
            <circle cx="139" cy="681" r="1.5" fill="var(--color-decorative-sky)" fillOpacity="0.22" />
            <circle cx="167" cy="678" r="1.5" fill="var(--color-decorative-sky)" fillOpacity="0.28" />
          </svg>
        </div>
        {/* Header */}
        <div className="relative z-10 flex items-center justify-between px-4 py-4 border-b border-card-border">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-linear-to-br from-navy to-sky flex items-center justify-center shrink-0 shadow-xs">
              <svg className="w-5 h-5 text-on-brand" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20 6h-2.18c.07-.44.18-.88.18-1.25C18 3.12 16.88 2 15.5 2c-.74 0-1.39.28-1.84.7L12 4.34 10.34 2.7C9.89 2.28 9.24 2 8.5 2 7.12 2 6 3.12 6 4.5c0 .37.11.81.18 1.25H4c-1.1 0-2 .9-2 2v3c0 .55.45 1 1 1h17c.55 0 1-.45 1-1V8c0-1.1-.9-2-2-2z"/>
                <path d="M11 13H4v6c0 1.1.9 2 2 2h5v-8zm9 0h-7v8h5c1.1 0 2-.9 2-2v-6z"/>
              </svg>
            </div>
            <span className="font-heading font-semibold text-text-primary text-lg">MediCare</span>
          </div>


        </div>

        {/* Navigation */}
        <nav className="relative z-10 flex-1 overflow-y-auto p-4 space-y-1.5">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'ui-nav-item ui-focus-ring group relative',
                  isActive && 'ui-nav-item-active font-medium',
                  !isActive && 'text-text-secondary'
                )}
              >
                {item.icon && (
                  <span className={cn('shrink-0', isActive && 'text-text-primary')}>
                    {item.icon}
                  </span>
                )}
                <span className="flex-1">{item.label}</span>
                {item.badge && (
                  <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-critical text-on-critical shadow-xs">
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
            <div className="flex items-center gap-3 px-3 py-3 rounded-xl border border-card-border bg-surface/70 backdrop-blur-sm shadow-xs">
              <div className="w-9 h-9 rounded-full bg-surface-muted flex items-center justify-center shrink-0">
                <span className="text-navy font-bold text-sm">{userName.charAt(0).toUpperCase()}</span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-text-primary truncate">{userName}</p>
                <p className="text-xs text-text-muted capitalize">{role}</p>
              </div>
            </div>
          )}

          {/* Theme toggle + Live indicator — 2-column grid */}
          <div className="grid grid-cols-2 gap-2">
            {/* Theme toggle card */}
            <ThemeToggle variant="card" />

            {/* Live indicator card */}
            <div className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-card-border bg-surface/70 backdrop-blur-sm shadow-xs">
              <LiveIndicator isConnected={isConnected} />
            </div>
          </div>

          {/* Logout card */}
          {onLogout && (
            <button
              onClick={onLogout}
              className="ui-button-base ui-button-outline ui-focus-ring w-full justify-center gap-2.5 text-critical hover:text-critical hover:bg-critical/10"
            >
              Logout
            </button>
          )}
        </div>
      </aside>
  );
};

Sidebar.displayName = 'Sidebar';
