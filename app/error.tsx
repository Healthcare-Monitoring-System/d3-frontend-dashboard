'use client';

/**
 * Global Error Page - D3 Healthcare
 * Catches unhandled errors at the app level
 */

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled error:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--background)' }}>
      <div className="max-w-md w-full text-center">
        <div className="w-20 h-20 rounded-full bg-critical-bg flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-critical" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h1 className="text-2xl font-heading font-bold text-text-primary mb-2">
          Something went wrong
        </h1>
        <p className="text-text-muted mb-6">
          An unexpected error occurred. Our team has been notified.
        </p>
        <button
          onClick={reset}
          className="px-8 py-3 rounded-xl bg-navy text-on-brand font-semibold hover:bg-navy-light transition-colors focus:outline-none focus:ring-2 focus:ring-sky focus:ring-offset-2"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
