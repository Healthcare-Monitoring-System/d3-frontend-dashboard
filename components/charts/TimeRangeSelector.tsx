/**
 * TimeRangeSelector Component - D3 Healthcare Design System
 * 5m/1h/24h time range buttons (desktop) / dropdown (mobile)
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';

export type TimeRange = '5m' | '1h' | '24h';

export interface TimeRangeSelectorProps {
  value: TimeRange;
  onChange: (range: TimeRange) => void;
  className?: string;
}

const timeRanges: { value: TimeRange; label: string }[] = [
  { value: '5m', label: '5 Minutes' },
  { value: '1h', label: '1 Hour' },
  { value: '24h', label: '24 Hours' },
];

export const TimeRangeSelector: React.FC<TimeRangeSelectorProps> = ({
  value,
  onChange,
  className,
}) => {
  return (
    <>
      {/* Desktop - Button Group */}
      <div className={cn('hidden sm:flex items-center gap-2', className)}>
        <span className="text-sm text-text-muted mr-1">Time Range:</span>
        <div className="inline-flex rounded-lg border border-card-border bg-slate-bg p-1">
          {timeRanges.map((range) => (
            <button
              key={range.value}
              onClick={() => onChange(range.value)}
              className={cn(
                'px-4 py-1.5 text-sm font-medium rounded-md transition-all',
                'focus:outline-none focus:ring-2 focus:ring-sky focus:ring-offset-1',
                value === range.value
                  ? 'bg-surface text-navy shadow-sm'
                  : 'text-text-secondary hover:text-navy hover:bg-surface/50'
              )}
            >
              {range.value.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile - Dropdown */}
      <div className={cn('sm:hidden', className)}>
        <label htmlFor="time-range-mobile" className="text-sm text-text-muted block mb-1">
          Time Range
        </label>
        <select
          id="time-range-mobile"
          value={value}
          onChange={(e) => onChange(e.target.value as TimeRange)}
          className={cn(
            'w-full px-3 py-2 rounded-lg border border-card-border',
            'bg-surface text-text-primary',
            'focus:outline-none focus:ring-2 focus:ring-sky focus:border-sky',
            'transition-colors'
          )}
        >
          {timeRanges.map((range) => (
            <option key={range.value} value={range.value}>
              {range.label}
            </option>
          ))}
        </select>
      </div>
    </>
  );
};

TimeRangeSelector.displayName = 'TimeRangeSelector';
