import { describe, it, expect } from 'vitest';
import { formatDate, formatTime, formatRelativeTime, formatVital, formatNumber, truncate } from '../formatters';

describe('formatDate', () => {
  it('formats a Date object with default format', () => {
    const date = new Date('2026-01-15T10:30:00Z');
    expect(formatDate(date)).toMatch(/Jan 15, 2026/);
  });

  it('formats a string date', () => {
    expect(formatDate('2026-03-01')).toMatch(/Mar 1, 2026/);
  });

  it('formats a timestamp number', () => {
    const ts = new Date('2026-06-20').getTime();
    expect(formatDate(ts)).toMatch(/Jun 20, 2026/);
  });

  it('accepts a custom format string', () => {
    const date = new Date('2026-01-15T10:30:00Z');
    expect(formatDate(date, 'yyyy-MM-dd')).toBe('2026-01-15');
  });
});

describe('formatTime', () => {
  it('returns time in h:mm a format', () => {
    const date = new Date('2026-01-15T14:30:00');
    expect(formatTime(date)).toMatch(/2:30 PM/i);
  });
});

describe('formatRelativeTime', () => {
  it('returns a relative time string', () => {
    const recent = new Date(Date.now() - 60_000); // 1 min ago
    const result = formatRelativeTime(recent);
    expect(result).toContain('ago');
  });
});

describe('formatVital', () => {
  it('formats pulse_rate with bpm unit', () => {
    expect(formatVital(78.4, 'pulse_rate')).toBe('78 bpm');
  });

  it('formats spo2 with % unit', () => {
    expect(formatVital(97.6, 'spo2')).toBe('98%');
  });

  it('formats temperature with °C unit', () => {
    expect(formatVital(36.7, 'temperature')).toBe('36.7°C');
  });

  it('rounds pulse_rate to nearest integer', () => {
    expect(formatVital(72.9, 'pulse_rate')).toBe('73 bpm');
  });
});

describe('formatNumber', () => {
  it('adds commas to large numbers', () => {
    expect(formatNumber(1000)).toBe('1,000');
    expect(formatNumber(1234567)).toBe('1,234,567');
  });

  it('leaves small numbers unchanged', () => {
    expect(formatNumber(42)).toBe('42');
  });
});

describe('truncate', () => {
  it('truncates text longer than limit', () => {
    expect(truncate('Hello World', 5)).toBe('Hello...');
  });

  it('returns full text if within limit', () => {
    expect(truncate('Hi', 10)).toBe('Hi');
  });

  it('returns full text if equal to limit', () => {
    expect(truncate('Hello', 5)).toBe('Hello');
  });
});
