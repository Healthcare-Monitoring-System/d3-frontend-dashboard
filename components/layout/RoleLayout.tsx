'use client';

/**
 * RoleLayout — client guard wrapper.
 * Verifies the user is authenticated and has the correct role.
 * Redirects to /login if not authenticated, or to own dashboard if wrong role.
 */

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore, type User } from '@/lib/stores/authStore';
import { ROLE_HOME } from '@/lib/utils/constants';

interface RoleLayoutProps {
  allowedRole: 'doctor' | 'patient' | 'admin' | 'h_admin';
  children: React.ReactNode;
}

function getCookieValue(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  return document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`))
    ?.split('=')[1];
}

export function RoleLayout({ allowedRole, children }: RoleLayoutProps) {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const hasDocument = typeof document !== 'undefined';
  const cookieRole = hasDocument ? decodeURIComponent(getCookieValue('auth-role') ?? '') : '';
  const cookieToken = hasDocument ? getCookieValue('auth-token') : undefined;
  const hasMatchingCookieRole = !!cookieToken && cookieRole === allowedRole;
  const hasMatchingStoreRole = isAuthenticated && user?.role === allowedRole;

  useEffect(() => {
    if (hasMatchingStoreRole) return;

    if (hasMatchingCookieRole) {
      useAuthStore.setState({
        user: {
          id: 'backend-session',
          name: 'MediCare User',
          email: '',
          role: cookieRole as User['role'],
        },
        token: decodeURIComponent(cookieToken),
        isAuthenticated: true,
        isLoading: false,
      });
      return;
    }

    if (isAuthenticated && user) {
      router.replace(ROLE_HOME[user.role] ?? '/login');
      return;
    }

    router.replace('/login');
  }, [
    hasMatchingStoreRole,
    hasMatchingCookieRole,
    cookieRole,
    cookieToken,
    isAuthenticated,
    user,
    router,
  ]);

  useEffect(() => {
    if (!hasMatchingCookieRole) return;

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 3000);

    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/me`, {
      credentials: 'include',
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error('No active backend session');
        return res.json();
      })
      .then((data) => {
        const backendUser = data?.user;
        if (!backendUser?.sub || !backendUser?.role) return;

        useAuthStore.setState({
          user: {
            id: backendUser.sub,
            name: backendUser.name || backendUser.preferred_username || backendUser.email || 'MediCare User',
            email: backendUser.email || '',
            role: backendUser.role,
            username: backendUser.preferred_username,
          },
          token: 'backend-session',
          isAuthenticated: true,
          isLoading: false,
        });
      })
      .catch(() => undefined)
      .finally(() => window.clearTimeout(timeout));

    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [hasMatchingCookieRole]);

  if (!hasDocument) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-bg">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-normal animate-ping" />
          <span className="text-text-muted text-sm">Loading…</span>
        </div>
      </div>
    );
  }

  if (hasMatchingCookieRole || hasMatchingStoreRole) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-bg">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-normal animate-ping" />
        <span className="text-text-muted text-sm">Redirecting…</span>
      </div>
    </div>
  );
}
