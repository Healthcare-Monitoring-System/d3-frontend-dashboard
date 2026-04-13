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
        className={`px-[17.6px] py-[7.2px] rounded-lg text-sm font-medium transition-colors hover:opacity-90 ${
          !isSignUp ? 'bg-navy text-on-brand' : 'text-slate-light'
        }`}
      >
        Log In
      </a>
      <a
        href="/login?tab=signup"
        className={`px-[17.6px] py-[7.2px] rounded-lg text-sm font-medium transition-colors hover:opacity-90 ${
          isSignUp ? 'bg-navy text-on-brand' : 'text-slate-light'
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
            className="px-[17.6px] py-[7.2px] rounded-lg text-sm font-medium bg-navy text-on-brand"
          >
            Log In
          </a>
          <a
            href="/login?tab=signup"
            className="px-[17.6px] py-[7.2px] rounded-lg text-sm font-medium text-slate-light"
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
