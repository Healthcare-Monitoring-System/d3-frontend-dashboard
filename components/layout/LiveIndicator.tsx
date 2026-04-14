/**
 * LiveIndicator Component - D3 Healthcare Design System
 * Shows Socket.IO connection status with pulsing animation
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';

export interface LiveIndicatorProps {
  isConnected: boolean;
  className?: string;
}

export const LiveIndicator = React.memo<LiveIndicatorProps>(({ isConnected, className }) => {
  return (
    <div className={cn('flex items-center gap-2', className)} title={isConnected ? 'Connected' : 'Disconnected'}>
      {/* Pulsing Dot */}
      <div className="relative flex items-center justify-center">
        <div
          className={cn(
            'w-2.5 h-2.5 rounded-full transition-colors',
            isConnected ? 'bg-normal' : 'bg-slate'
          )}
        />
        {isConnected && (
          <div className="absolute inset-0 w-2.5 h-2.5 rounded-full bg-normal animate-ping opacity-75" />
        )}
      </div>

      {/* Label */}
      <span
        className={cn(
          'text-xs font-medium transition-colors',
          isConnected ? 'text-normal' : 'text-text-muted'
        )}
      >
        {isConnected ? 'Live' : 'Offline'}
      </span>
    </div>
  );
});

LiveIndicator.displayName = 'LiveIndicator';
