/**
 * VitalCard Component - D3 Healthcare Design System
 * Displays patient vital signs with status indicators
 */

import React from 'react';
import { cn } from '@/lib/utils/cn';
import { Card, CardContent } from './Card';

export interface VitalCardProps {
  label: string;
  value: string | number;
  unit: string;
  status: 'normal' | 'warning' | 'critical';
  trend?: 'up' | 'down' | 'stable';
  icon?: React.ReactNode;
  lastUpdated?: string;
  className?: string;
}

export const VitalCard = React.memo<VitalCardProps>(({
  label,
  value,
  unit,
  status,
  trend,
  icon,
  lastUpdated,
  className,
}) => {
  const statusColors = {
    normal: 'border-normal/20 bg-normal-bg',
    warning: 'border-warning/20 bg-warning-bg',
    critical: 'border-critical/20 bg-critical-bg',
  };

  const statusDotColors = {
    normal: 'bg-normal',
    warning: 'bg-warning',
    critical: 'bg-critical',
  };

  const trendIcons = {
    up: (
      <svg className="w-4 h-4 text-critical" fill="currentColor" viewBox="0 0 20 20">
        <path
          fillRule="evenodd"
          d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z"
          clipRule="evenodd"
        />
      </svg>
    ),
    down: (
      <svg className="w-4 h-4 text-normal" fill="currentColor" viewBox="0 0 20 20">
        <path
          fillRule="evenodd"
          d="M14.707 10.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L9 12.586V5a1 1 0 012 0v7.586l2.293-2.293a1 1 0 011.414 0z"
          clipRule="evenodd"
        />
      </svg>
    ),
    stable: (
      <svg className="w-4 h-4 text-text-muted" fill="currentColor" viewBox="0 0 20 20">
        <path
          fillRule="evenodd"
          d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
          clipRule="evenodd"
        />
      </svg>
    ),
  };

  return (
    <Card
      variant="bordered"
      padding="md"
      className={cn('border', statusColors[status], className)}
    >
      <CardContent>
        <div className="mb-3 flex items-start justify-between">
          <div className="flex items-center gap-2">
            {icon && <div className="text-text-muted">{icon}</div>}
            <span className="text-sm font-medium text-text-secondary">{label}</span>
          </div>
          <div className={cn('w-2 h-2 rounded-full', statusDotColors[status])} />
        </div>

        <div className="flex items-end justify-between">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-heading font-bold text-text-primary sm:text-[2rem]">{value}</span>
              <span className="text-sm sm:text-base text-text-muted">{unit}</span>
            </div>
            {lastUpdated && (
              <p className="mt-1 text-xs text-text-muted">Updated {lastUpdated}</p>
            )}
          </div>

          {trend && <div className="mb-1">{trendIcons[trend]}</div>}
        </div>
      </CardContent>
    </Card>
  );
});

VitalCard.displayName = 'VitalCard';
