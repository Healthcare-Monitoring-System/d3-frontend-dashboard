'use client';

import { useEffect } from 'react';
import { ErrorState } from '@/components/notifications/ErrorState';

export default function DoctorError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Doctor route error:', error);
  }, [error]);

  return (
    <ErrorState
      title="Doctor page unavailable"
      description="This clinical view could not be loaded. Try refreshing the page."
      onAction={reset}
    />
  );
}
