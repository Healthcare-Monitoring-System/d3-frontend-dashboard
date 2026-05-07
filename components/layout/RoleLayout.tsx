'use client';

/**
 * RoleLayout — client guard wrapper.
 * Verifies the user is authenticated and has the correct role.
 * Redirects to /login if not authenticated, or to own dashboard if wrong role.
 */

import { useEffect, useState } from 'react';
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
  const [mounted, setMounted] = useState(false);
  const [isHydratingSession, setIsHydratingSession] = useState(true);
  const [fallbackUser, setFallbackUser] = useState<User | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => setMounted(true), 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    if (isAuthenticated && user) {
      setIsHydratingSession(false);
      return;
    }

    let cancelled = false;

    async function hydrateBackendSession() {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 3000);

      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/me`, {
          credentials: 'include',
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error('No active backend session');
        }

        const data = await res.json();
        const backendUser = data?.user;
        if (!backendUser?.sub || !backendUser?.role) {
          throw new Error('Invalid backend session payload');
        }

        const hydratedUser: User = {
          id: backendUser.sub,
          name: backendUser.name || backendUser.preferred_username || backendUser.email || 'MediCare User',
          email: backendUser.email || '',
          role: backendUser.role,
          username: backendUser.preferred_username,
        };

        if (!cancelled) {
          useAuthStore.setState({
            user: hydratedUser,
            token: 'backend-session',
            isAuthenticated: true,
            isLoading: false,
          });
          setIsHydratingSession(false);
        }
      } catch {
        if (!cancelled) {
          const cookieRole = decodeURIComponent(getCookieValue('auth-role') ?? '');
          const cookieToken = getCookieValue('auth-token');
          if (cookieRole === allowedRole) {
            const cookieUser: User = {
              id: 'backend-session',
              name: 'MediCare User',
              email: '',
              role: cookieRole as User['role'],
            };
            setFallbackUser(cookieUser);
            useAuthStore.setState({
              user: cookieUser,
              token: cookieToken ? decodeURIComponent(cookieToken) : 'backend-session',
              isAuthenticated: true,
              isLoading: false,
            });
          }
          setIsHydratingSession(false);
        }
      } finally {
        window.clearTimeout(timeout);
      }
    }

    hydrateBackendSession();

    return () => {
      cancelled = true;
    };
  }, [mounted, isAuthenticated, user]);

  useEffect(() => {
    if (!mounted || isHydratingSession) return;
    const activeUser = user ?? fallbackUser;
    if (!activeUser) {
      router.replace('/login');
      return;
    }
    if (activeUser.role !== allowedRole) {
      router.replace(ROLE_HOME[activeUser.role] ?? '/login');
    }
  }, [mounted, isHydratingSession, user, fallbackUser, allowedRole, router]);

  if (!mounted) {
    return <>{children}</>;
  }

  const activeUser = user ?? fallbackUser;
  if (isHydratingSession || !activeUser || activeUser.role !== allowedRole) {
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
