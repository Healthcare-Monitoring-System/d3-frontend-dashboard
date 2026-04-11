'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

function AuthNavButtonsInner() {
  const searchParams = useSearchParams();
  const tab = searchParams.get('tab');
  const isSignUp = tab === 'signup';

  const activeStyle = { backgroundColor: '#2a4a6b', color: '#fff' };
  const ghostStyle = { color: '#5a7a96' };

  return (
    <div className="flex items-center gap-1">
      <a
        href="/login?tab=signin"
        className="px-[17.6px] py-[7.2px] rounded-lg text-sm font-medium transition-colors hover:opacity-90"
        style={!isSignUp ? activeStyle : ghostStyle}
      >
        Log In
      </a>
      <a
        href="/login?tab=signup"
        className="px-[17.6px] py-[7.2px] rounded-lg text-sm font-medium transition-colors hover:opacity-90"
        style={isSignUp ? activeStyle : ghostStyle}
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
            className="px-[17.6px] py-[7.2px] rounded-lg text-sm font-medium"
            style={{ backgroundColor: '#2a4a6b', color: '#fff' }}
          >
            Log In
          </a>
          <a
            href="/login?tab=signup"
            className="px-[17.6px] py-[7.2px] rounded-lg text-sm font-medium"
            style={{ color: '#5a7a96' }}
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
