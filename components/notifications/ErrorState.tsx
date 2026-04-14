'use client';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';

interface ErrorStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction: () => void;
  fullPage?: boolean;
}

export function ErrorState({
  title = 'Something went wrong',
  description = 'An unexpected error interrupted this screen. Try reloading the view.',
  actionLabel = 'Try Again',
  onAction,
  fullPage = false,
}: ErrorStateProps) {
  return (
    <div className={fullPage ? 'min-h-screen flex items-center justify-center p-4' : 'flex min-h-[60vh] items-center justify-center p-8'}>
      <div className="w-full max-w-xl space-y-4">
        <Alert variant="error" title={title}>
          {description}
        </Alert>
        <div className="flex justify-center">
          <Button type="button" variant="primary" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
