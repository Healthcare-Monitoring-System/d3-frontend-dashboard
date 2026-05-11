'use client';

/**
 * RoleLayout — client guard wrapper.
 * Verifies the user is authenticated and has the correct role.
 * Redirects to /login if not authenticated, or to own dashboard if wrong role.
 */

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore, type User } from '@/lib/stores/authStore';
import { ROLE_HOME } from '@/lib/utils/constants';
import { buildLoginPageHref } from '@/lib/auth/login';
import { resolveCurrentUserProfile } from '@/lib/auth/profileResolver';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? 'https://api.medipulse.life';

interface RoleLayoutProps {
  allowedRole: 'doctor' | 'patient' | 'admin' | 'h_admin';
  children: React.ReactNode;
}

function clearAuthCookies() {
  document.cookie = 'session_id=; path=/; max-age=0';
  document.cookie = 'auth-token=; path=/; max-age=0';
  document.cookie = 'auth-role=; path=/; max-age=0';
}

function getCookieValue(name: string): string | null {
  if (typeof document === 'undefined') return null;

  return document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`))
    ?.split('=')
    .slice(1)
    .join('=') ?? null;
}

function getCookieSessionUser(): User | null {
  const role = getCookieValue('auth-role') as User['role'] | null;
  const token = getCookieValue('auth-token');

  if (!role || !token) return null;

  return {
    id: 'cookie-session',
    name: 'MediPulse User',
    email: '',
    role,
  };
}

async function buildResolvedUser(baseUser: User): Promise<User> {
  const existingUser = useAuthStore.getState().user;
  const mergedUser: User = {
    ...existingUser,
    ...baseUser,
    id: baseUser.id,
    role: baseUser.role,
    email: baseUser.email,
    username: baseUser.username,
  };

  const profile = await resolveCurrentUserProfile(mergedUser);
  if (!profile) {
    return mergedUser;
  }

  return {
    ...mergedUser,
    ...profile,
    id: mergedUser.id,
    role: mergedUser.role,
    email: mergedUser.email,
    username: mergedUser.username,
  };
}

export function RoleLayout({ allowedRole, children }: RoleLayoutProps) {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [isHydratingSession, setIsHydratingSession] = useState(true);
  const [fallbackUser, setFallbackUser] = useState<User | null>(null);
  const hasHydratedSession = useRef(false);

  useEffect(() => {
    const id = window.setTimeout(() => setMounted(true), 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!mounted || hasHydratedSession.current) return;
    hasHydratedSession.current = true;

    let cancelled = false;

    async function hydrateBackendSession() {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 10000);

      try {
        const res = await fetch(`${BACKEND_URL}/api/auth/me`, {
          credentials: 'include',
          signal: controller.signal,
        });

        if (!res.ok) {
          await res.text();
          throw new Error(`No active backend session (${res.status})`);
        }

        const data = await res.json();
        const backendUser = data?.user;
        if (!backendUser?.sub || !backendUser?.role) {
          throw new Error('Invalid backend session payload');
        }

        const hydratedUser: User = {
          id: backendUser.id?.toString() || backendUser.sub,
          name: backendUser.name || backendUser.preferred_username || backendUser.email || 'MediPulse User',
          email: backendUser.email || '',
          role: backendUser.role,
          username: backendUser.preferred_username,
          domainId: backendUser.domainId,
          organizationId: backendUser.organizationId?.toString(),
          firstName: backendUser.firstName,
          lastName: backendUser.lastName,
          avatar: backendUser.avatarUrl ?? undefined,
          contactNo: backendUser.contactNo ?? null,
          birthDay: backendUser.birthDay ?? null,
          gender: backendUser.gender ?? null,
        };

        const resolvedUser = await buildResolvedUser(hydratedUser);

        if (!cancelled) {
          setFallbackUser(resolvedUser);
          useAuthStore.setState({
            user: resolvedUser,
            token: 'backend-session',
            isAuthenticated: true,
            isLoading: false,
          });
          setIsHydratingSession(false);
        }
      } catch {
        if (!cancelled) {
          const cookieUser = getCookieSessionUser();
          if (cookieUser) {
            setFallbackUser(cookieUser);
            useAuthStore.setState({
              user: cookieUser,
              token: 'cookie-session',
              isAuthenticated: true,
              isLoading: false,
            });
            setIsHydratingSession(false);
            return;
          }

          if (isAuthenticated && user) {
            setIsHydratingSession(false);
            return;
          }

          clearAuthCookies();
          useAuthStore.getState().logout();
          setIsHydratingSession(false);
          router.replace(buildLoginPageHref(window.location.pathname) + '&auth=session_expired');
        }
      } finally {
        window.clearTimeout(timeout);
      }
    }

    hydrateBackendSession();

    return () => {
      cancelled = true;
    };
  }, [mounted, isAuthenticated, router, user]);

  useEffect(() => {
    if (!mounted || isHydratingSession) return;
    const activeUser = user ?? fallbackUser;
    if (!activeUser) {
      router.replace(buildLoginPageHref(window.location.pathname));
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
