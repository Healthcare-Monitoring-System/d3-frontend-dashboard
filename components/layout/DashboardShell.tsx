'use client';

/**
 * DashboardShell — full-page layout: Sidebar (desktop sticky) + TopBar (mobile dropdown) + content.
 * Shared across all role-based dashboards.
 */

import { useRef } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { ConnectionBanner } from '@/components/notifications/ConnectionBanner';
import { CriticalAlertBanner } from '@/components/notifications/CriticalAlertBanner';
import { ScrollToTop } from '@/components/ui/ScrollToTop';
import { useAuthStore } from '@/lib/stores/authStore';
import { useSocketStore } from '@/lib/stores/socketStore';

interface DashboardShellProps {
  children: React.ReactNode;
  title?: string;
  fallbackRole?: 'doctor' | 'patient' | 'admin';
}

function getCookieValue(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  return document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`))
    ?.split('=')[1];
}

function getRouteRole(): 'doctor' | 'patient' | 'admin' | null {
  if (typeof window === 'undefined') return null;
  const pathname = window.location.pathname;
  if (pathname.startsWith('/doctor')) return 'doctor';
  if (pathname.startsWith('/patient')) return 'patient';
  if (pathname.startsWith('/admin')) return 'admin';
  return null;
}

export function DashboardShell({ children, title, fallbackRole }: DashboardShellProps) {
  const { user } = useAuthStore();
  const { isConnected, isReconnecting } = useSocketStore();
  const scrollRef = useRef<HTMLDivElement>(null);
  const cookieRole = decodeURIComponent(getCookieValue('auth-role') ?? '');
  const routeRole = fallbackRole ?? getRouteRole();
  const displayUser = user ?? (
    cookieRole === 'doctor' || cookieRole === 'patient' || cookieRole === 'admin'
      ? { name: 'MediCare User', role: cookieRole as 'doctor' | 'patient' | 'admin' }
      : routeRole
        ? { name: 'MediCare User', role: routeRole }
      : null
  );

  const clearLocalAuth = () => {
    document.cookie = 'session_id=; path=/; max-age=0';
    document.cookie = 'auth-token=; path=/; max-age=0';
    document.cookie = 'auth-role=; path=/; max-age=0';
    localStorage.removeItem('auth-storage');
    useAuthStore.getState().logout();
  };

  const handleLogout = async () => {
    clearLocalAuth();

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 2500);
    const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/logout`, {
      method: 'GET',
      credentials: 'include',
      signal: controller.signal,
    }).catch(() => null);
    window.clearTimeout(timeout);
    const data = await res?.json().catch(() => null);

    if (data?.url) {
      window.location.href = data.url;
      return;
    }
    window.location.href = '/login';
  };

  if (!displayUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-bg">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-normal animate-ping" />
          <span className="text-text-muted text-sm">Preparing dashboard...</span>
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
      {/* Desktop sidebar — hidden on mobile, sticky in flex flow on lg+ */}
      <CriticalAlertBanner />
      <Sidebar
        role={displayUser.role}
        onLogout={handleLogout}
        userName={displayUser.name}
      />

      {/* Main content column */}
      <div ref={scrollRef} className="flex-1 min-h-0 flex flex-col min-w-0 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <ConnectionBanner
          isOnline={isConnected || (typeof window !== 'undefined' && navigator.onLine)}
          isReconnecting={isReconnecting}
        />

        {/* Mobile dropdown nav — hidden on lg+ */}
        <TopBar
          title={title}
          role={displayUser.role}
          userName={displayUser.name}
          onLogout={handleLogout}
        />

        <main id="main-content" className="flex-1 p-4 md:p-6 lg:p-8">
          {children}
        </main>
        <ScrollToTop containerRef={scrollRef} />
      </div>
    </div>
  );
}
