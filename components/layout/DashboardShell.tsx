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
import { useThemeStore } from '@/lib/stores/themeStore';
import { mockLogout } from '@/lib/api/mock/mockApi';

interface DashboardShellProps {
  children: React.ReactNode;
  title?: string;
}

export function DashboardShell({ children, title }: DashboardShellProps) {
  const { user } = useAuthStore();
  const { isConnected, isReconnecting } = useSocketStore();
  const { theme } = useThemeStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isDark = theme === 'dark';

  const handleLogout = async () => {
    await mockLogout();
    useAuthStore.getState().logout();
    window.location.href = '/login';
  };

  if (!user) return null;

  return (
    <div
      className="flex min-h-screen"
      style={{
        background: 'var(--background)',
        backgroundAttachment: 'fixed',
      }}
    >
      {/* Sidebar */}
      <Sidebar
        role={user.role}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
        userName={user.name}
      />

      {/* Main column */}
      <div className="flex-1 flex flex-col min-w-0 relative overflow-hidden">
        {/* Decorative background pattern — fixed to viewport */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">

          {/* ── Pulsing gradient bubbles ── */}
          {/* Bubble 1 — large, top-left */}
          <div
            className="animate-pulse-bubble-1 absolute rounded-full"
            style={{
              width: 420,
              height: 420,
              top: -100,
              left: 80,
              background: isDark
                ? 'radial-gradient(circle, rgba(30,45,61,0.9) 0%, rgba(26,37,53,0.5) 45%, transparent 75%)'
                : 'radial-gradient(circle, #b9d4ee 0%, rgba(185,212,238,0.5) 45%, transparent 75%)',
            }}
          />
          {/* Bubble 2 — largest, center-right */}
          <div
            className="animate-pulse-bubble-2 absolute rounded-full"
            style={{
              width: 520,
              height: 520,
              top: 200,
              right: -80,
              background: isDark
                ? 'radial-gradient(circle, rgba(30,45,61,0.85) 0%, rgba(26,37,53,0.45) 40%, transparent 72%)'
                : 'radial-gradient(circle, #b9d4ee 0%, rgba(185,212,238,0.45) 40%, transparent 72%)',
            }}
          />
          {/* Bubble 3 — medium, bottom-center */}
          <div
            className="animate-pulse-bubble-3 absolute rounded-full"
            style={{
              width: 380,
              height: 380,
              bottom: -60,
              left: '40%',
              background: isDark
                ? 'radial-gradient(circle, rgba(30,45,61,0.88) 0%, rgba(26,37,53,0.5) 42%, transparent 74%)'
                : 'radial-gradient(circle, #b9d4ee 0%, rgba(185,212,238,0.5) 42%, transparent 74%)',
            }}
          />

          <svg
            className="w-full h-full"
            viewBox="0 0 1440 900"
            preserveAspectRatio="xMidYMid slice"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Theme-aware colors for SVG pattern */}
            {(() => {
              const skyFill = isDark ? '#2a3a52' : '#b9d4ee';
              const accentFill = isDark ? '#3d5480' : '#455c9e';
              return (
                <>
                  {/* ── TOP WAVES ── */}
                  <path d="M-20,-20 C180,70 380,5 600,60 C820,115 1020,35 1240,55 C1360,66 1420,30 1460,18 L1460,-40 L-20,-40 Z"
                    fill={skyFill} fillOpacity="0.30" />
                  <path d="M-20,22 C150,95 360,28 580,82 C800,136 1000,58 1220,75 C1350,84 1420,50 1460,38 L1460,-40 L-20,-40 Z"
                    fill={skyFill} fillOpacity="0.20" />
                  <path d="M-20,50 C130,112 340,52 560,100 C780,150 980,78 1200,92 C1340,100 1415,68 1460,58 L1460,-40 L-20,-40 Z"
                    fill={accentFill} fillOpacity="0.10" />

                  {/* ── BOTTOM WAVES ── */}
                  <path d="M-20,900 C200,840 420,872 660,852 C900,832 1080,868 1300,850 C1400,841 1445,852 1460,848 L1460,940 L-20,940 Z"
                    fill={skyFill} fillOpacity="0.28" />
                  <path d="M-20,920 C220,860 440,890 680,868 C920,846 1100,882 1320,862 C1410,852 1448,862 1460,860 L1460,940 L-20,940 Z"
                    fill={skyFill} fillOpacity="0.35" />
                  <path d="M-20,938 C240,878 460,904 700,882 C940,860 1120,895 1340,876 C1420,866 1452,874 1460,872 L1460,940 L-20,940 Z"
                    fill={accentFill} fillOpacity="0.13" />

                  {/* ── TOP-LEFT cross + dot cluster ── */}
                  <rect x="72"  y="90"  width="5" height="28" rx="2.5" fill={skyFill} fillOpacity="0.55" />
                  <rect x="62"  y="100" width="25" height="5" rx="2.5" fill={skyFill} fillOpacity="0.55" />
                  {[130,148,166,184,202,220].flatMap((cx, ci) =>
                    [114,130,146].map((cy, ri) => (
                      <circle key={`tl-${ci}-${ri}`} cx={cx} cy={cy} r="3.2"
                        fill={skyFill} fillOpacity={0.38 - ri * 0.06} />
                    ))
                  )}

                  {/* ── TOP-RIGHT cross + dot cluster ── */}
                  <rect x="1320" y="62"  width="5" height="28" rx="2.5" fill={accentFill} fillOpacity="0.35" />
                  <rect x="1310" y="72"  width="25" height="5" rx="2.5" fill={accentFill} fillOpacity="0.35" />
                  {[1370,1388,1406,1424].flatMap((cx, ci) =>
                    [40,56,72].map((cy, ri) => (
                      <circle key={`tr-${ci}-${ri}`} cx={cx} cy={cy} r="3"
                        fill={accentFill} fillOpacity={0.22 - ri * 0.04} />
                    ))
                  )}

                  {/* ── BOTTOM-LEFT cross + dot cluster ── */}
                  <rect x="115"  y="850" width="5" height="28" rx="2.5" fill={accentFill} fillOpacity="0.30" />
                  <rect x="105"  y="860" width="25" height="5" rx="2.5" fill={accentFill} fillOpacity="0.30" />
                  {[50,68,86,104].flatMap((cx, ci) =>
                    [846,862,878].map((cy, ri) => (
                      <circle key={`bl-${ci}-${ri}`} cx={cx} cy={cy} r="3"
                        fill={skyFill} fillOpacity={0.35 - ri * 0.05} />
                    ))
                  )}

                  {/* ── BOTTOM-RIGHT cross + dot cluster ── */}
                  <rect x="1260" y="856" width="5" height="28" rx="2.5" fill={skyFill} fillOpacity="0.50" />
                  <rect x="1250" y="866" width="25" height="5" rx="2.5" fill={skyFill} fillOpacity="0.50" />
                  {[1320,1338,1356,1374,1392,1410].flatMap((cx, ci) =>
                    [848,864,880].map((cy, ri) => (
                      <circle key={`br-${ci}-${ri}`} cx={cx} cy={cy} r="3.2"
                        fill={skyFill} fillOpacity={0.40 - ri * 0.06} />
                    ))
                  )}

                  {/* ── MID-LEFT accent cross ── */}
                  <rect x="30"  y="430" width="4" height="22" rx="2" fill={skyFill} fillOpacity="0.35" />
                  <rect x="22"  y="439" width="20" height="4" rx="2" fill={skyFill} fillOpacity="0.35" />

                  {/* ── MID-RIGHT accent cross ── */}
                  <rect x="1406" y="430" width="4" height="22" rx="2" fill={accentFill} fillOpacity="0.25" />
                  <rect x="1398" y="439" width="20" height="4" rx="2" fill={accentFill} fillOpacity="0.25" />
                </>
              );
            })()}
          </svg>
        </div>

        <div className="relative z-10 flex flex-col flex-1 min-h-0">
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
    </div>
  );
}
