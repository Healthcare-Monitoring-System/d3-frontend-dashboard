/**
 * ConnectionBanner Component - D3 Healthcare Design System
 * Displays banner when offline or connection is lost
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';

export interface ConnectionBannerProps {
  isOnline: boolean;
  isReconnecting?: boolean;
  onRetry?: () => void;
  className?: string;
}

export const ConnectionBanner: React.FC<ConnectionBannerProps> = ({
  isOnline,
  isReconnecting = false,
  onRetry,
  className,
}) => {
  if (isOnline) return null;

  return (
    <div
      className={cn(
        'fixed top-0 left-0 right-0 z-50 animate-slide-in-down',
        className
      )}
      role="alert"
      aria-live="polite"
    >
      <div className="bg-warning text-on-warning px-4 py-3 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Warning Icon */}
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>

            {/* Message */}
            <div>
              <p className="font-medium">
                {isReconnecting ? 'Reconnecting to server...' : 'No internet connection'}
              </p>
              <p className="text-sm text-on-warning/90 mt-0.5">
                {isReconnecting
                  ? 'Please wait while we restore the connection'
                  : 'Some features may not be available. Check your network connection.'}
              </p>
            </div>
          </div>

          {/* Retry Button */}
          {!isReconnecting && onRetry && (
            <button
              onClick={onRetry}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-colors flex-shrink-0',
                'bg-overlay-subtle hover:bg-overlay-strong',
                'focus:outline-none focus:ring-2 focus:ring-text-inverse focus:ring-offset-2 focus:ring-offset-status-warning'
              )}
            >
              Retry
            </button>
          )}

          {/* Spinner when reconnecting */}
          {isReconnecting && (
            <div className="flex-shrink-0">
              <svg className="animate-spin h-5 w-5 text-on-warning" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

ConnectionBanner.displayName = 'ConnectionBanner';
