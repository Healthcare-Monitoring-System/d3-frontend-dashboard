'use client';

/**
 * DashboardShell — full-page layout: Sidebar (desktop sticky) + TopBar + content area.
 * Shared across all role-based dashboards.
 */

import { useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { ConnectionBanner } from '@/components/notifications/ConnectionBanner';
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
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await mockLogout();
    useAuthStore.getState().logout();
    window.location.href = '/login';
  };

  if (!user) return null;

  return (
    <div className="flex min-h-screen bg-slate-bg">
      {/* Sidebar */}
      <Sidebar
        role={user.role}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
        userName={user.name}
      />

      {/* Main column */}
      <div className="flex-1 flex flex-col min-w-0">
        {!isConnected && (
          <ConnectionBanner
            isOnline={false}
            isReconnecting={isReconnecting}
          />
        )}

        <TopBar
          title={title}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="flex-1 overflow-auto p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
