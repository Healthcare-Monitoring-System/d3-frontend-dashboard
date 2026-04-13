/**
 * Switch Component - D3 Healthcare Design System
 * Toggle switch for boolean settings
 */

'use client';

import React from 'react';
import { Switch as HeadlessSwitch } from '@headlessui/react';
import { cn } from '@/lib/utils/cn';

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  size = 'md',
  className,
}) => {
  const sizes = {
    sm: {
      switch: 'h-5 w-9',
      translate: checked ? 'translate-x-4' : 'translate-x-0.5',
      dot: 'h-4 w-4',
    },
    md: {
      switch: 'h-6 w-11',
      translate: checked ? 'translate-x-5' : 'translate-x-0.5',
      dot: 'h-5 w-5',
    },
    lg: {
      switch: 'h-7 w-14',
      translate: checked ? 'translate-x-7' : 'translate-x-0.5',
      dot: 'h-6 w-6',
    },
  };

  return (
    <HeadlessSwitch.Group>
      <div className={cn('flex items-center gap-3', className)}>
        <HeadlessSwitch
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          className={cn(
            'relative inline-flex shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out',
            'focus:outline-none focus:ring-2 focus:ring-sky focus:ring-offset-2',
            sizes[size].switch,
            checked ? 'bg-navy' : 'bg-slate-light',
            disabled && 'opacity-50 cursor-not-allowed',
            !disabled && 'cursor-pointer'
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none inline-block transform rounded-full bg-surface shadow-lg ring-0 transition duration-200 ease-in-out',
              sizes[size].dot,
              sizes[size].translate
            )}
          />
        </HeadlessSwitch>

        {(label || description) && (
          <HeadlessSwitch.Label className="flex-1 cursor-pointer select-none">
            {label && (
              <span
                className={cn(
                  'block text-sm font-medium',
                  disabled ? 'text-text-muted' : 'text-text-primary'
                )}
              >
                {label}
              </span>
            )}
            {description && (
              <span className="block text-xs text-text-muted mt-0.5">
                {description}
              </span>
            )}
          </HeadlessSwitch.Label>
        )}
      </div>
    </HeadlessSwitch.Group>
  );
};

Switch.displayName = 'Switch';
