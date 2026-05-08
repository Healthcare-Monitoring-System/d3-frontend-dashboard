/**
 * AlertItem Component - MediPulse Design System
 * Displays alert/notification with icon, message, timestamp, and severity
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/Button';

export interface AlertItemProps {
  severity: 'critical' | 'warning' | 'info';
  message: string;
  timestamp: Date | string;
  patientName?: string;
  acknowledged?: boolean;
  onAcknowledge?: () => void;
  onClick?: () => void;
  className?: string;
}

const severityConfig = {
  critical: {
    bgColor: 'border-critical/25 bg-critical-bg/80 hover:bg-critical-bg',
    textColor: 'text-critical',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    ),
  },
  warning: {
    bgColor: 'border-warning/25 bg-warning-bg/80 hover:bg-warning-bg',
    textColor: 'text-warning',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  info: {
    bgColor: 'border-normal/25 bg-normal-bg/80 hover:bg-normal-bg',
    textColor: 'text-normal',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
};

export const AlertItem = React.memo<AlertItemProps>(({
  severity,
  message,
  timestamp,
  patientName,
  acknowledged = false,
  onAcknowledge,
  onClick,
  className,
}) => {
  const config = severityConfig[severity];

  const formatTimestamp = (date: Date | string) => {
    const alertDate = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diffMs = now.getTime() - alertDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return alertDate.toLocaleDateString();
  };

  return (
    <div
      onClick={onClick}
      className={cn(
        'rounded-xl border p-4 transition-colors',
        config.bgColor,
        onClick && 'cursor-pointer',
        acknowledged && 'opacity-60',
        className
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn('mt-0.5 shrink-0 rounded-lg bg-surface/80 p-2', config.textColor)}>
          {config.icon}
        </div>

        <div className="flex-1 min-w-0">
          {patientName && (
            // <div className="font-medium text-text-primary text-sm mb-1">{patientName}</div>
            <div className="font-normal text-text-primary text-sm mb-1">{patientName}</div>
          )}
          <p className="text-text-primary text-sm leading-relaxed">{message}</p>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-xs text-text-muted">{formatTimestamp(timestamp)}</span>
            {acknowledged && (
              <span className="flex items-center gap-1 text-xs font-medium text-normal">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Acknowledged
              </span>
            )}
          </div>
        </div>

        {!acknowledged && onAcknowledge && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onAcknowledge();
            }}
            className="shrink-0 self-start"
          >
            Acknowledge
          </Button>
        )}
      </div>
    </div>
  );
});

AlertItem.displayName = 'AlertItem';
