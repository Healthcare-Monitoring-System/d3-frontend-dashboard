'use client';

/**
 * Global Error Page - D3 Healthcare
 * Catches unhandled errors at the app level
 */

import { useEffect } from 'react';
import { ErrorState } from '@/components/notifications/ErrorState';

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
    <ErrorState
      fullPage
      title="Something went wrong"
      description="An unexpected error occurred. Try reloading this view."
      onAction={reset}
    />
  );
}
