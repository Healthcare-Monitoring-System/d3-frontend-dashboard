"use client";

import { useEffect, Suspense, useRef, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useAuthStore, type User } from '@/lib/stores/authStore';
import { ROLE_HOME } from '@/lib/utils/constants';

type BackendCallbackResponse = {
  success: boolean;
  sessionId?: string;
  token?: string;
  redirectTo?: string;
  user?: {
    id?: string;
    sub?: string;
    role: User['role'] | string;
    firstName?: string;
    lastName?: string;
    preferred_username?: string;
    name?: string;
    email?: string;
  };
  message?: string;
};

function setClientAuthCookies(token: string, role: string) {
  document.cookie = `auth-token=${encodeURIComponent(token)}; path=/; max-age=86400; SameSite=Lax`;
  document.cookie = `auth-role=${encodeURIComponent(role)}; path=/; max-age=86400; SameSite=Lax`;
}

function getSafeDestination(dest: string | null): string | null {
  if (!dest || !dest.startsWith('/') || dest.startsWith('//')) {
    return null;
  }

  return dest;
}

function CallbackHandler() {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? 'https://api.medipulse.life';
  const searchParams = useSearchParams();
  const code = searchParams.get('code');
  const dest = searchParams.get('dest');
  const state = searchParams.get('state');
  const router = useRouter();
  const submittedRef = useRef(false);
  const [status, setStatus] = useState('Verifying your sign-in...');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!code || submittedRef.current) return;
    submittedRef.current = true;

    (async () => {
      try {
        const isExchangeCode = !!dest || !state;
        setStatus(isExchangeCode ? 'Completing secure session exchange...' : 'Exchanging secure sign-in code...');

        const res = await fetch(
          isExchangeCode ? `${backendUrl}/api/auth/exchange` : `${backendUrl}/api/auth/callback`,
          {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(isExchangeCode ? { code } : { code, state }),
          }
        );

        const data = (await res.json().catch(() => null)) as BackendCallbackResponse | null;
        if (!res.ok || !data?.success || !data.user) {
          throw new Error(data?.message ?? 'Authentication failed. Please try signing in again.');
        }

        const user: User = {
          id: data.user.id ?? data.user.sub ?? '',
          name: data.user.name || data.user.preferred_username || data.user.email || 'MediPulse User',
          firstName: data.user.firstName,
          lastName: data.user.lastName,
          email: data.user.email || '',
          role: data.user.role as User['role'],
          username: data.user.preferred_username,
        };

        const token = data.token ?? data.sessionId ?? `keycloak-${data.user.id ?? data.user.sub ?? 'session'}`;
        useAuthStore.setState({ user, token, isAuthenticated: true, isLoading: false });
        setClientAuthCookies(token, user.role);

        setStatus('Opening your dashboard...');
        router.replace(getSafeDestination(dest) || data.redirectTo || (ROLE_HOME[user.role] ?? '/login'));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error during authentication');
        setStatus('Sign-in could not be completed');
      }
    })();
  }, [backendUrl, code, dest, state, router]);

  return (
    <div className="ui-auth-shell">
      <Card className="ui-auth-card w-full" padding="lg">
        <div className="ui-auth-header">
          <div className="ui-auth-badge">
            <svg className="h-[18px] w-[18px] animate-spin" fill="none" viewBox="0 0 24 24" aria-hidden="true">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-80" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z" />
            </svg>
          </div>

          <div className="space-y-2">
            <p className="font-heading text-xl tracking-tight text-navy">MediPulse</p>
            <div className="space-y-1">
              <h1 className="text-3xl font-heading font-bold tracking-tight text-text-primary sm:text-4xl">
                Completing Sign-In
              </h1>
              <p className="mx-auto max-w-md text-sm leading-6 text-text-secondary sm:text-base">
                {status}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 space-y-4">
          <div className="ui-auth-note text-sm leading-6">
            {code ? 'Keep this page open while your secure session is prepared.' : 'No sign-in code was found in the callback URL.'}
          </div>

          {error ? (
            <div className="rounded-xl border border-critical/20 bg-critical-bg p-4 text-sm text-critical" role="alert">
              <p className="font-semibold">Sign-in failed</p>
              <p className="mt-1">{error}</p>
              <Button type="button" variant="primary" size="md" className="mt-4" onClick={() => router.replace('/login')}>
                Try again
              </Button>
            </div>
          ) : (
            <div className="h-2 overflow-hidden rounded-full bg-surface-muted" aria-hidden="true">
              <div className="h-full w-1/2 animate-pulse rounded-full bg-navy" />
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="ui-auth-shell">
          <div className="ui-auth-card h-[20rem] animate-pulse" />
        </div>
      }
    >
      <CallbackHandler />
    </Suspense>
  );
}
