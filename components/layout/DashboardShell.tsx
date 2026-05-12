'use client';

/**
 * DashboardShell — full-page layout: Sidebar (desktop sticky) + TopBar (mobile dropdown) + content.
 * Shared across all role-based dashboards.
 */

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { ConnectionBanner } from '@/components/notifications/ConnectionBanner';
import { CriticalAlertBanner } from '@/components/notifications/CriticalAlertBanner';
import { MessageNotificationBanner } from '@/components/notifications/MessageNotificationBanner';
import { ScrollToTop } from '@/components/ui/ScrollToTop';
import { useAuthStore } from '@/lib/stores/authStore';
import { useSocketStore } from '@/lib/stores/socketStore';

interface DashboardShellProps {
  children: React.ReactNode;
  title?: string;
  fallbackRole?: 'doctor' | 'patient' | 'admin' | 'h_admin';
}

function getCookieValue(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;

  return document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`))
    ?.split('=')[1];
}

function getRouteRole(): 'doctor' | 'patient' | 'admin' | 'h_admin' | null {
  if (typeof window === 'undefined') return null;

  const pathname = window.location.pathname;

  if (pathname.startsWith('/doctor')) return 'doctor';
  if (pathname.startsWith('/patient')) return 'patient';
  if (pathname.startsWith('/h-admin')) return 'h_admin';
  if (pathname.startsWith('/admin')) return 'admin';

  return null;
}

export function DashboardShell({
  children,
  title,
  fallbackRole,
}: DashboardShellProps) {
  const { user } = useAuthStore();

  const { isConnected, isReconnecting } = useSocketStore();
  const [browserOnline, setBrowserOnline] = useState(true);
  // useSyncExternalStore: server snapshot = false, client snapshot = true.
  // This is the React 18 recommended way to detect client-side rendering
  // without calling setState inside a useEffect.
  const mounted = useSyncExternalStore(
    () => () => {},   // subscribe: no-op (value never changes after hydration)
    () => true,       // client snapshot
    () => false,      // server snapshot
  );

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateOnlineState = () => setBrowserOnline(navigator.onLine);

    updateOnlineState();
    window.addEventListener('online', updateOnlineState);
    window.addEventListener('offline', updateOnlineState);

    return () => {
      window.removeEventListener('online', updateOnlineState);
      window.removeEventListener('offline', updateOnlineState);
    };
  }, []);

  // Only resolve cookie/route role after hydration to prevent server/client mismatch
  const cookieRole = mounted ? decodeURIComponent(getCookieValue('auth-role') ?? '') : '';

  const routeRole = mounted ? (fallbackRole ?? getRouteRole()) : null;

  const cookieUser =
    cookieRole === 'doctor' ||
      cookieRole === 'patient' ||
      cookieRole === 'admin' ||
      cookieRole === 'h_admin'
      ? {
        name: 'MediPulse User',
        role: cookieRole as
          | 'doctor'
          | 'patient'
          | 'admin'
          | 'h_admin',
      }
      : null;

  const routeUser = routeRole
    ? {
      name: 'MediPulse User',
      role: routeRole,
    }
    : null;

  const displayUser = user ?? cookieUser ?? routeUser;

  const handleLogout = () => {
    try {
      useAuthStore.getState().logout?.();
    } catch { }

    document.cookie =
      'auth-token=; path=/; max-age=0';

    document.cookie =
      'auth-role=; path=/; max-age=0';

    document.cookie =
      'session_id=; path=/; max-age=0';

    localStorage.removeItem('auth-storage');

    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? 'https://api.medipulse.life';
    window.location.href =
      `${backendUrl}/api/auth/logout`;
  };

  if (!displayUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-bg">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-normal animate-ping" />

          <span className="text-text-muted text-sm">
            Preparing dashboard...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{
        background: 'var(--background)',
        backgroundAttachment: 'fixed',
      }}
    >
      <CriticalAlertBanner />
      <MessageNotificationBanner />

      <Sidebar
        role={displayUser.role}
        onLogout={handleLogout}
        userName={displayUser.name}
      />

      <div
        ref={scrollRef}
        className="flex-1 min-h-0 flex flex-col min-w-0 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <ConnectionBanner
          isOnline={
            isConnected ||
            browserOnline
          }
          isReconnecting={isReconnecting}
        />

        <TopBar
          title={title}
          role={displayUser.role}
          userName={displayUser.name}
          onLogout={handleLogout}
        />

        <main
          id="main-content"
          className="flex-1 p-4 md:p-6 lg:p-8"
        >
          {children}
        </main>

        <ScrollToTop containerRef={scrollRef} />
      </div>
    </div>
  );
}
