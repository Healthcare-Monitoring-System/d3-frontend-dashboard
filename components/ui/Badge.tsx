/**
 * Badge Component - D3 Healthcare Design System
 * Status indicators and labels
 */

import React from 'react';
import { cn } from '@/lib/utils/cn';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ variant = 'default', size = 'md', dot = false, className, children, ...props }, ref) => {
    const variants = {
      default: 'bg-sky-pale text-text-primary border border-sky/30',
      success: 'bg-normal-bg text-normal border border-normal/30',
      warning: 'bg-warning-bg text-warning border border-warning/30',
      danger: 'bg-critical-bg text-critical border border-critical/30',
      info: 'bg-sky text-text-primary border border-sky-dark',
      outline: 'bg-transparent text-text-primary border border-card-border',
    };

    const sizes = {
      sm: 'px-2 py-0.5 text-xs',
      md: 'px-2.5 py-1 text-sm',
      lg: 'px-3 py-1.5 text-base',
    };

    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full font-medium',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {dot && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';
