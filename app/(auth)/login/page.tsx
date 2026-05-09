"use client";

import { Suspense, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { redirectToBackendLogin, resolveLoginReturnPath } from '@/lib/auth/login';

function LoginContent() {
  const searchParams = useSearchParams();
  const from = searchParams.get('from');
  const authStatus = searchParams.get('auth');
  const loggedOut = searchParams.get('loggedOut') === '1';
  const returnPath = resolveLoginReturnPath(from);
  const showManualSignin = loggedOut || authStatus === 'failed' || authStatus === 'missing';

  useEffect(() => {
    if (showManualSignin) return;
    redirectToBackendLogin(returnPath);
  }, [returnPath, showManualSignin]);

  if (showManualSignin) {
    return (
      <Card className="w-full max-w-md" padding="lg">
        <div className="space-y-4 text-center">
          <h1 className="text-2xl font-heading font-bold text-text-primary">
            {loggedOut ? 'Signed out' : 'Sign-in needs attention'}
          </h1>
          <p className="text-sm text-text-secondary">
            {loggedOut
              ? 'Your session has been cleared. Click below to start a new sign-in flow.'
              : 'The previous sign-in could not be completed. Click below to try again.'}
          </p>
          <Button type="button" variant="primary" size="md" className="w-full" onClick={() => redirectToBackendLogin(returnPath)}>
            Sign In
          </Button>
        </div>
      </Card>
    );
  }

  return null;
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginContent />
    </Suspense>
  );
}
