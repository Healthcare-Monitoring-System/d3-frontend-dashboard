/**
 * Skeleton Component - D3 Healthcare Design System
 * Loading placeholders with shimmer animation
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';
import { Card } from '@/components/ui/Card';

export interface SkeletonProps {
  variant?: 'text' | 'circular' | 'rectangular' | 'rounded';
  width?: string | number;
  height?: string | number;
  className?: string;
  animate?: boolean;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  variant = 'text',
  width,
  height,
  className,
  animate = true,
}) => {
  const baseClasses = cn(
    'bg-surface-muted/80',
    animate && 'animate-pulse',
    className
  );

  const variantClasses = {
    text: 'rounded h-4',
    circular: 'rounded-full',
    rectangular: '',
    rounded: 'rounded-lg',
  };

  const style: React.CSSProperties = {
    width: width || (variant === 'text' ? '100%' : undefined),
    height: height || (variant === 'circular' ? width : undefined),
  };

  return (
    <div
      className={cn(baseClasses, variantClasses[variant])}
      style={style}
      aria-label="Loading..."
      role="status"
    />
  );
};

Skeleton.displayName = 'Skeleton';

export interface SkeletonCardProps {
  className?: string;
  showAvatar?: boolean;
  bodyLines?: number;
  showMedia?: boolean;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({
  className,
  showAvatar = true,
  bodyLines = 2,
  showMedia = true,
}) => (
  <Card className={cn('ui-loading-section space-y-4', className)}>
    <div className="flex items-center gap-4">
      {showAvatar && <Skeleton variant="circular" width={48} height={48} />}
      <div className="min-w-0 flex-1 space-y-2">
        <Skeleton width="60%" height={18} />
        <Skeleton width="38%" height={14} />
      </div>
    </div>
    {showMedia && (
      <Skeleton variant="rounded" height={120} className="w-full rounded-xl" />
    )}
    <div className="space-y-2">
      {Array.from({ length: bodyLines }).map((_, index) => (
        <Skeleton
          key={index}
          width={index === bodyLines - 1 ? '72%' : '100%'}
          height={14}
        />
      ))}
    </div>
  </Card>
);

export interface SkeletonTableProps {
  rows?: number;
  columns?: number;
  className?: string;
  showHeader?: boolean;
}

export const SkeletonTable: React.FC<SkeletonTableProps> = ({
  rows = 5,
  columns = 4,
  className,
  showHeader = true,
}) => (
  <div
    className={cn(
      'ui-loading-section overflow-hidden rounded-xl border border-card-border bg-surface shadow-sm',
      className
    )}
    role="status"
    aria-label="Loading table"
  >
    {showHeader && (
      <div className="grid gap-4 border-b border-card-border bg-surface-muted p-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {Array.from({ length: columns }).map((_, index) => (
          <Skeleton key={index} width={index === columns - 1 ? '55%' : '70%'} height={12} />
        ))}
      </div>
    )}
    <div className="divide-y divide-card-border">
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div
          key={rowIndex}
          className="grid items-center gap-4 p-4"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: columns }).map((_, columnIndex) => (
            <Skeleton
              key={columnIndex}
              width={columnIndex === 0 ? '78%' : columnIndex === columns - 1 ? '56%' : '68%'}
              height={14}
            />
          ))}
        </div>
      ))}
    </div>
  </div>
);

export interface SkeletonDashboardKPICardProps {
  className?: string;
  showIcon?: boolean;
}

export const SkeletonDashboardKPI: React.FC<SkeletonDashboardKPICardProps> = ({
  className,
  showIcon = false,
}) => (
  <div
    className={cn(
      'ui-loading-section h-full rounded-xl border border-card-border bg-card-bg p-4 shadow-sm backdrop-blur-sm sm:p-5 lg:rounded-2xl lg:p-6',
      className
    )}
    role="status"
    aria-label="Loading dashboard metric"
  >
    <div className="flex items-start justify-between gap-3 sm:gap-4">
      <div className="min-w-0 flex-1 space-y-2">
        <Skeleton width="42%" height={14} />
        <Skeleton width="58%" height={34} className="max-w-[12rem]" />
        <Skeleton width="72%" height={12} />
      </div>
      {showIcon && (
        <Skeleton variant="rounded" width={44} height={44} className="shrink-0 rounded-xl" />
      )}
    </div>
  </div>
);

export interface SkeletonChartProps {
  className?: string;
  height?: number;
  showToolbar?: boolean;
  showLegend?: boolean;
}

export const SkeletonChart: React.FC<SkeletonChartProps> = ({
  className,
  height = 300,
  showToolbar = true,
  showLegend = true,
}) => (
  <Card className={cn('ui-loading-section space-y-4', className)}>
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-2">
        <Skeleton width="42%" height={18} />
        <Skeleton width="64%" height={14} />
      </div>
      {showToolbar && <Skeleton variant="rounded" width={112} height={36} className="rounded-xl" />}
    </div>
    <div className="relative overflow-hidden rounded-xl border border-card-border bg-surface-muted/40 p-4">
      <Skeleton variant="rounded" height={height} className="w-full rounded-lg" />
      <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-end justify-between">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} width={10} height={index % 2 === 0 ? 52 : 84} className="rounded-full opacity-40" />
        ))}
      </div>
    </div>
    {showLegend && (
      <div className="flex flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <Skeleton variant="circular" width={10} height={10} />
          <Skeleton width={64} height={12} />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton variant="circular" width={10} height={10} />
          <Skeleton width={72} height={12} />
        </div>
      </div>
    )}
  </Card>
);
