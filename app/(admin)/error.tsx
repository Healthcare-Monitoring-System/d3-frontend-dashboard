'use client';

import { useEffect } from 'react';
import { ErrorState } from '@/components/notifications/ErrorState';

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Admin route error:', error);
  }, [error]);

  return (
    <ErrorState
      title="Admin page unavailable"
      description="This admin screen could not be loaded. Try refreshing the page."
      onAction={reset}
    />
  );
}
