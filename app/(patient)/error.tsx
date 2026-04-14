'use client';

import { useEffect } from 'react';
import { ErrorState } from '@/components/notifications/ErrorState';

export default function PatientError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Patient route error:', error);
  }, [error]);

  return (
    <ErrorState
      title="Patient page unavailable"
      description="This health view could not be loaded. Try refreshing the page."
      onAction={reset}
    />
  );
}
