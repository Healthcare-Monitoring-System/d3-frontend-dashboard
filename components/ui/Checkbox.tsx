/**
 * Checkbox Component - D3 Healthcare Design System
 * Accessible checkbox with label support
 */

import React from 'react';
import { cn } from '@/lib/utils/cn';

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  description?: string;
  error?: string;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, description, error, className, id, ...props }, ref) => {
    const checkboxId = id || `checkbox-${Math.random().toString(36).substr(2, 9)}`;

    return (
      <div className={cn('flex items-start gap-3', className)}>
        <div className="flex items-center h-5">
          <input
            ref={ref}
            type="checkbox"
            id={checkboxId}
            className={cn(
              'w-5 h-5 rounded-md border-2 transition-all cursor-pointer',
              'text-navy focus:ring-2 focus:ring-sky focus:ring-offset-2',
              error
                ? 'border-status-critical'
                : 'border-slate-light hover:border-sky',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              // Custom checkbox styling
              'checked:bg-navy checked:border-navy',
              'appearance-none bg-white',
              'relative',
              'after:content-[""] after:absolute after:hidden after:left-[6px] after:top-[2px]',
              'after:w-1.5 after:h-3 after:border-white after:border-r-2 after:border-b-2',
              'after:rotate-45',
              'checked:after:block'
            )}
            {...props}
          />
        </div>

        {(label || description) && (
          <div className="flex-1">
            {label && (
              <label
                htmlFor={checkboxId}
                className={cn(
                  'block text-sm font-medium cursor-pointer select-none',
                  error ? 'text-status-critical' : 'text-text-primary',
                  props.disabled && 'opacity-50 cursor-not-allowed'
                )}
              >
                {label}
              </label>
            )}
            {description && (
              <p className="mt-0.5 text-xs text-text-muted">{description}</p>
            )}
            {error && (
              <p className="mt-1 text-xs text-status-critical">{error}</p>
            )}
          </div>
        )}
      </div>
    );
  }
);

Checkbox.displayName = 'Checkbox';
