'use client';

/**
 * useAuth — convenience hook for auth state + actions
 * Adds cookie sync so middleware can read role/token
 */

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/authStore';
import { mockLogin, mockLogout } from '@/lib/api/mock/mockApi';

const ROLE_HOME: Record<string, string> = {
  doctor: '/doctor/dashboard',
  patient: '/patient/dashboard',
  admin: '/admin/dashboard',
};

export function useAuth() {
  const router = useRouter();
  const { user, token, isAuthenticated, isLoading, setUser } = useAuthStore();

  const login = useCallback(
    async (email: string, password: string) => {
      const store = useAuthStore.getState();
      store.login(email, password); // runs mock + sets Zustand state

      // Actually call mockLogin directly so cookies are set
      const { user: loggedUser, token: loggedToken } = await mockLogin(email, password);

      useAuthStore.setState({
        user: loggedUser,
        token: loggedToken,
        isAuthenticated: true,
        isLoading: false,
      });

      const home = ROLE_HOME[loggedUser.role] ?? '/login';
      router.push(home);
    },
    [router]
  );

  const logout = useCallback(async () => {
    await mockLogout();
    useAuthStore.getState().logout();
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
