'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

export interface SegmentedControlOption<T extends string> {
  value: T;
  label: ReactNode;
  ariaLabel?: string;
  disabled?: boolean;
}

interface BaseProps<T extends string> {
  options: readonly SegmentedControlOption<T>[];
  className?: string;
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  ariaLabel?: string;
}

interface SingleSelectProps<T extends string> extends BaseProps<T> {
  value: T;
  onChange: (value: T) => void;
  multiple?: false;
}

interface MultiSelectProps<T extends string> extends BaseProps<T> {
  value: readonly T[];
  onChange: (value: T[]) => void;
  multiple: true;
}

export type SegmentedControlProps<T extends string> =
  | SingleSelectProps<T>
  | MultiSelectProps<T>;

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  className,
  size = 'md',
  fullWidth = false,
  ariaLabel,
  multiple = false,
}: SegmentedControlProps<T>) {
  const isSelected = (optionValue: T) =>
    multiple
      ? (value as readonly T[]).includes(optionValue)
      : value === optionValue;

  const handleSelect = (optionValue: T) => {
    if (multiple) {
      const nextValue = isSelected(optionValue)
        ? (value as readonly T[]).filter((item) => item !== optionValue)
        : [...value, optionValue];
      (onChange as (value: T[]) => void)(nextValue as T[]);
      return;
    }

    if (value !== optionValue) {
      (onChange as (value: T) => void)(optionValue);
    }
  };

  return (
    <div
      role={multiple ? 'group' : 'toolbar'}
      aria-label={ariaLabel}
      className={cn(
        'inline-flex flex-wrap items-center gap-1 rounded-xl border border-card-border bg-sky-pale p-1 transition-[background-color,border-color,box-shadow] duration-150 ease-out',
        fullWidth && 'flex w-full',
        className,
      )}
    >
      {options.map((option) => {
        const selected = isSelected(option.value);

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => handleSelect(option.value)}
            aria-pressed={selected}
            aria-label={option.ariaLabel}
            disabled={option.disabled}
            className={cn(
              'ui-focus-ring inline-flex items-center justify-center rounded-lg font-medium transition-[background-color,color,box-shadow,transform] duration-150 ease-out',
              'disabled:cursor-not-allowed disabled:opacity-50',
              fullWidth && 'flex-1',
              size === 'sm' ? 'min-h-9 px-3 py-1.5 text-xs' : 'min-h-10 px-4 py-2 text-sm',
              selected
                ? 'bg-surface text-text-primary shadow-sm -translate-y-px'
                : 'text-text-muted hover:bg-surface/70 hover:text-text-primary active:translate-y-px active:bg-surface',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
