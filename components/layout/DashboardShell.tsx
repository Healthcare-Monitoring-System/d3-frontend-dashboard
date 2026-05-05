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
}

export function DashboardShell({ children, title }: DashboardShellProps) {
  const { user } = useAuthStore();
  const { isConnected, isReconnecting } = useSocketStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleLogout = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/logout`, {
      method: 'GET',
      credentials: 'include',
    }).catch(() => null);
    const data = await res?.json().catch(() => null);
    document.cookie = 'auth-token=; path=/; max-age=0';
    document.cookie = 'auth-role=; path=/; max-age=0';
    useAuthStore.getState().logout();
    if (data?.url) {
      window.location.href = data.url;
      return;
    }
    window.location.href = '/login';
  };

  if (!user) return null;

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
        role={user.role}
        onLogout={handleLogout}
        userName={user.name}
      />

      {/* Main content column */}
      <div ref={scrollRef} className="flex-1 min-h-0 flex flex-col min-w-0 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {!isConnected && (
          <ConnectionBanner
            isOnline={false}
            isReconnecting={isReconnecting}
          />
        )}

        {/* Mobile dropdown nav — hidden on lg+ */}
        <TopBar
          title={title}
          role={user.role}
          userName={user.name}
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
