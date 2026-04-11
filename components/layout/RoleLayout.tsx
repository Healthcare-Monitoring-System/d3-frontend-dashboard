'use client';

/**
 * RoleLayout — client guard wrapper.
 * Verifies the user is authenticated and has the correct role.
 * Redirects to /login if not authenticated, or to own dashboard if wrong role.
 */

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/authStore';

const ROLE_HOME: Record<string, string> = {
  doctor: '/doctor/dashboard',
  patient: '/patient/dashboard',
  admin: '/admin/dashboard',
};

interface RoleLayoutProps {
  allowedRole: 'doctor' | 'patient' | 'admin';
  children: React.ReactNode;
}

export function RoleLayout({ allowedRole, children }: RoleLayoutProps) {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated || !user) {
      router.replace('/login');
      return;
    }
    if (user.role !== allowedRole) {
      router.replace(ROLE_HOME[user.role] ?? '/login');
    }
  }, [isAuthenticated, user, allowedRole, router]);

  if (!isAuthenticated || !user || user.role !== allowedRole) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-bg">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-normal animate-ping" />
          <span className="text-text-muted text-sm">Loading…</span>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
