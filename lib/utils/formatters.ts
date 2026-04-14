/**
 * Formatting Utilities for D3 Healthcare Monitoring System
 */

import { format, formatDistanceToNow } from 'date-fns';

/**
 * Format date to readable string
 */
export const formatDate = (date: Date | string | number, formatStr: string = 'MMM d, yyyy'): string => {
  const dateObj = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
  return format(dateObj, formatStr);
};

/**
 * Format date to time string
 */
export const formatTime = (date: Date | string | number): string => {
  const dateObj = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
  return format(dateObj, 'h:mm a');
};

/**
 * Format date to relative time ("2 hours ago")
 */
export const formatRelativeTime = (date: Date | string | number): string => {
  const dateObj = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
  return formatDistanceToNow(dateObj, { addSuffix: true });
};

/**
 * Format vitals value with unit
 */
export const formatVital = (value: number, type: 'pulse_rate' | 'spo2' | 'temperature'): string => {
  switch (type) {
    case 'pulse_rate':
      return `${Math.round(value)} bpm`;
    case 'spo2':
      return `${Math.round(value)}%`;
    case 'temperature':
      return `${value.toFixed(1)}\u00B0C`;
    default:
      return String(value);
  }
};

/**
 * Format number with commas
 */
export const formatNumber = (num: number): string => {
  return num.toLocaleString('en-US');
};

/**
 * Truncate text with ellipsis
 */
export const truncate = (text: string, length: number): string => {
  if (text.length <= length) return text;
  return text.slice(0, length) + '...';
};
