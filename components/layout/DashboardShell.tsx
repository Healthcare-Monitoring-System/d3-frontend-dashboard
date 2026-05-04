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
import { mockLogout } from '@/lib/api/mock/mockApi';

interface DashboardShellProps {
  children: React.ReactNode;
  title?: string;
}

export function DashboardShell({ children, title }: DashboardShellProps) {
  const { user } = useAuthStore();
  const { isConnected, isReconnecting } = useSocketStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleLogout = async () => {
    const email = useAuthStore.getState().user?.email;
    await mockLogout();
    if (email) {
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/logout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      }).catch(() => {});
    }
    useAuthStore.getState().logout();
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
