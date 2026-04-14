'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

function AuthNavButtonsInner() {
  const searchParams = useSearchParams();
  const tab = searchParams.get('tab');
  const isSignUp = tab === 'signup';

  return (
    <div className="flex items-center gap-1">
      <a
        href="/login?tab=signin"
        className={`ui-button-base min-h-9 px-4 text-sm ${
          !isSignUp ? 'ui-button-primary' : 'ui-button-ghost'
        }`}
      >
        Log In
      </a>
      <a
        href="/login?tab=signup"
        className={`ui-button-base min-h-9 px-4 text-sm ${
          isSignUp ? 'ui-button-primary' : 'ui-button-ghost'
        }`}
      >
        Sign Up
      </a>
    </div>
  );
}

export function AuthNavButtons() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center gap-1">
          <a
            href="/login?tab=signin"
            className="ui-button-base ui-button-primary min-h-9 px-4 text-sm"
          >
            Log In
          </a>
          <a
            href="/login?tab=signup"
            className="ui-button-base ui-button-ghost min-h-9 px-4 text-sm"
          >
            Sign Up
          </a>
        </div>
      }
    >
      <AuthNavButtonsInner />
    </Suspense>
  );
}
