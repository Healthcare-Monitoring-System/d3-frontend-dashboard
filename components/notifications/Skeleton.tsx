/**
 * Skeleton Component - D3 Healthcare Design System
 * Loading placeholders with shimmer animation
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';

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
    'bg-slate-bg',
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

// Preset skeleton components for common use cases
export const SkeletonCard: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('bg-surface border border-card-border rounded-xl p-6 space-y-4', className)}>
    <div className="flex items-center gap-4">
      <Skeleton variant="circular" width={48} height={48} />
      <div className="flex-1 space-y-2">
        <Skeleton width="60%" />
        <Skeleton width="40%" />
      </div>
    </div>
    <Skeleton variant="rectangular" height={100} className="rounded-lg" />
    <div className="space-y-2">
      <Skeleton width="100%" />
      <Skeleton width="80%" />
    </div>
  </div>
);

export const SkeletonTable: React.FC<{ rows?: number; className?: string }> = ({ rows = 5, className }) => (
  <div className={cn('bg-surface border border-card-border rounded-xl overflow-hidden', className)}>
    <div className="p-4 border-b border-card-border">
      <Skeleton width="30%" height={24} />
    </div>
    <div className="divide-y divide-card-border">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="p-4 flex items-center gap-4">
          <Skeleton variant="circular" width={40} height={40} />
          <div className="flex-1 space-y-2">
            <Skeleton width="70%" />
            <Skeleton width="50%" />
          </div>
          <Skeleton width={80} height={32} className="rounded-lg" />
        </div>
      ))}
    </div>
  </div>
);

export const SkeletonChart: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('bg-surface border border-card-border rounded-xl p-6 space-y-4', className)}>
    <div className="flex items-center justify-between">
      <Skeleton width="40%" height={24} />
      <Skeleton width={100} height={32} className="rounded-lg" />
    </div>
    <Skeleton variant="rectangular" height={300} className="rounded-lg" />
  </div>
);
