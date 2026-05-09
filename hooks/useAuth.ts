'use client';

/**
 * useAuth — convenience hook for auth state + actions
 * Adds cookie sync so middleware can read role/token
 */

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/authStore';
import { ROLE_HOME } from '@/lib/utils/constants';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? 'https://api.medipulse.life';

function clearClientAuthCookies() {
  document.cookie = 'session_id=; path=/; max-age=0';
  document.cookie = 'auth-token=; path=/; max-age=0';
  document.cookie = 'auth-role=; path=/; max-age=0';
}

export function useAuth() {
  const router = useRouter();
  const { user, token, isAuthenticated, isLoading, setUser } = useAuthStore();

  const login = useCallback(
    async () => {
      const loginUrl = new URL(`${BACKEND_URL}/api/auth/login`);
      const returnTo = `${window.location.origin}${window.location.pathname}${window.location.search}`;
      loginUrl.searchParams.set('returnTo', returnTo);
      window.location.href = loginUrl.toString();
    },
    []
  );

  const logout = useCallback(async () => {
    const res = await fetch(`${BACKEND_URL}/api/auth/logout`, {
      method: 'GET',
      credentials: 'include',
    }).catch(() => null);
    const data = await res?.json().catch(() => null);
    clearClientAuthCookies();
    useAuthStore.getState().logout();
    if (data?.url) {
      window.location.href = data.url;
      return;
    }
    router.push('/login');
  }, [router]);

  return {
    user,
    token,
    isAuthenticated,
    isLoading,
    login,
    logout,
    setUser,
    roleHome: user ? (ROLE_HOME[user.role] ?? '/login') : '/login',
  };
}
