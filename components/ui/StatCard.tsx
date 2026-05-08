/**
 * StatCard — compact metric card for admin and doctor dashboards.
 * Shared to avoid duplication between role-specific pages.
 */

import React from 'react';
import { cn } from '@/lib/utils/cn';

export interface StatCardProps {
  label: string;
  value: number | string;
  /** Short subtitle shown below the value (e.g. "3 critical") */
  sub?: string;
  /** Icon shown on the right */
  icon?: React.ReactNode;
  /** Tailwind text-color class for the value (e.g. "text-critical") */
  color?: string;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, sub, icon, color = 'text-text-primary', className }) => (
  <div className={cn('h-full rounded-xl lg:rounded-2xl border border-card-border bg-card-bg shadow-sm backdrop-blur-sm p-4 sm:p-5 lg:p-6', className)}>
    <div className="flex items-start justify-between gap-3 sm:gap-4">
      <div className="min-w-0 space-y-1.5">
        {/* <p className="text-xs sm:text-sm font-medium leading-5 text-text-secondary">{label}</p> */}
        <p className="text-xs sm:text-sm font-normal leading-5 text-text-secondary">{label}</p>
        <p className={cn('text-[1.5rem] sm:text-[1.75rem] lg:text-3xl font-heading font-bold leading-none tracking-tight truncate', color)}>{value}</p>
        {sub && <p className="text-[11px] sm:text-xs leading-5 text-text-muted">{sub}</p>}
      </div>
      {icon && (
        <span aria-hidden="true" className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-lg sm:rounded-xl bg-surface-muted text-text-secondary">
          {icon}
        </span>
      )}
    </div>
  </div>
);

StatCard.displayName = 'StatCard';
