/**
 * ToastContainer Component - D3 Healthcare Design System
 * Manages toast notification stack (uses existing Toast component)
 */

'use client';

import React, { useCallback, useState } from 'react';
import { Toast, ToastProps } from '@/components/ui/Toast';
import { cn } from '@/lib/utils/cn';

export interface ToastMessage extends Omit<ToastProps, 'onClose'> {
  id: string;
}

export interface ToastContainerProps {
  toasts: ToastMessage[];
  onRemove: (id: string) => void;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';
  className?: string;
}

const positionClasses = {
  'top-right': 'top-4 right-4',
  'top-left': 'top-4 left-4',
  'bottom-right': 'bottom-4 right-4',
  'bottom-left': 'bottom-4 left-4',
  'top-center': 'top-4 left-1/2 -translate-x-1/2',
  'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2',
};

export const ToastContainer: React.FC<ToastContainerProps> = ({
  toasts,
  onRemove,
  position = 'top-right',
  className,
}) => {
  const [closingIds, setClosingIds] = useState<string[]>([]);

  const handleRemove = useCallback((id: string) => {
    setClosingIds((current) => {
      if (current.includes(id)) {
        return current;
      }
      return [...current, id];
    });

    window.setTimeout(() => {
      setClosingIds((current) => current.filter((item) => item !== id));
      onRemove(id);
    }, 180);
  }, [onRemove]);

  if (toasts.length === 0) return null;

  return (
    <div
      className={cn(
        'fixed z-50 flex flex-col gap-2 w-full max-w-sm pointer-events-none',
        positionClasses[position],
        className
      )}
      role="region"
      aria-label="Notifications"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            'pointer-events-auto ui-toast-motion',
            closingIds.includes(toast.id) ? 'ui-toast-exit' : 'ui-toast-enter',
          )}
        >
          <Toast
            {...toast}
            onClose={() => handleRemove(toast.id)}
          />
        </div>
      ))}
    </div>
  );
};

ToastContainer.displayName = 'ToastContainer';
