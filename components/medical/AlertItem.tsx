/**
 * AlertItem Component - D3 Healthcare Design System
 * Displays alert/notification with icon, message, timestamp, and severity
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';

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
    bgColor: 'bg-status-critical-bg hover:bg-status-critical-bg/80',
    textColor: 'text-status-critical',
    borderColor: 'border-l-status-critical',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    ),
  },
  warning: {
    bgColor: 'bg-status-warning-bg hover:bg-status-warning-bg/80',
    textColor: 'text-status-warning',
    borderColor: 'border-l-status-warning',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  info: {
    bgColor: 'bg-sky-pale hover:bg-sky-pale/80',
    textColor: 'text-sky',
    borderColor: 'border-l-sky',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
};

export const AlertItem: React.FC<AlertItemProps> = ({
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
        'border-l-4 rounded-r-lg p-4 transition-all',
        config.bgColor,
        config.borderColor,
        onClick && 'cursor-pointer',
        acknowledged && 'opacity-60',
        className
      )}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className={cn('shrink-0 mt-0.5', config.textColor)}>
          {config.icon}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {patientName && (
            <div className="font-medium text-text-primary text-sm mb-1">{patientName}</div>
          )}
          <p className="text-text-primary text-sm leading-relaxed">{message}</p>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-xs text-text-muted">{formatTimestamp(timestamp)}</span>
            {acknowledged && (
              <span className="text-xs text-status-normal font-medium flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Acknowledged
              </span>
            )}
          </div>
        </div>

        {/* Acknowledge Button */}
        {!acknowledged && onAcknowledge && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAcknowledge();
            }}
            className={cn(
              'shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
              'bg-white hover:bg-slate-bg border border-card-border',
              'focus:outline-none focus:ring-2 focus:ring-sky'
            )}
          >
            Acknowledge
          </button>
        )}
      </div>
    </div>
  );
};

AlertItem.displayName = 'AlertItem';
