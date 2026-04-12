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
  /** Emoji or string icon shown on the right */
  icon?: string;
  /** Tailwind text-color class for the value (e.g. "text-critical") */
  color?: string;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, sub, icon, color = 'text-text-primary', className }) => (
  <div className={cn('p-5 bg-surface rounded-2xl border border-card-border shadow-sm', className)}>
    <div className="flex items-start justify-between">
      <div className="min-w-0">
        <p className="text-sm text-text-muted font-medium">{label}</p>
        <p className={cn('text-3xl font-bold mt-1 truncate', color)}>{value}</p>
        {sub && <p className="text-xs text-text-muted mt-0.5">{sub}</p>}
      </div>
      {icon && <span className="text-3xl shrink-0 ml-2">{icon}</span>}
    </div>
  </div>
);

StatCard.displayName = 'StatCard';
