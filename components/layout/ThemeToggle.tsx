/**
 * ThemeToggle Component - D3 Healthcare Design System
 * Dark/Light mode toggle — uses shared Zustand themeStore so Sidebar and Settings stay in sync.
 * variant="icon" (default) — icon-only button for TopBar / settings
 * variant="card" — bordered pill with icon + label for Sidebar footer
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';
import { useThemeStore } from '@/lib/stores/themeStore';

interface ThemeToggleProps {
  className?: string;
  variant?: 'icon' | 'card';
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className, variant = 'icon' }) => {
  const { theme, toggleTheme } = useThemeStore();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => { setMounted(true); }, []);

  if (!mounted) {
    return variant === 'card'
      ? <div className="h-10 rounded-xl border border-card-border" />
      : <div className="w-10 h-10" />;
  }

  const iconSvg = theme === 'dark' ? (
    <svg className={cn(variant === 'card' ? 'w-4 h-4 shrink-0' : 'w-6 h-6')} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
    </svg>
  ) : (
    <svg className={cn(variant === 'card' ? 'w-4 h-4 shrink-0' : 'w-6 h-6')} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  );

  if (variant === 'card') {
    return (
      <button
        onClick={toggleTheme}
        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        className={cn(
          'flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-card-border dark:border-slate/40 bg-transparent',
          'text-text-secondary dark:text-slate-300 hover:bg-sky-pale dark:hover:bg-surface-hover transition-colors text-sm font-medium w-full',
          className
        )}
      >
        {iconSvg}
        <span>{theme === 'light' ? 'Light' : 'Dark'}</span>
      </button>
    );
  }

  return (
    <button
      onClick={toggleTheme}
      className={cn(
        'relative p-2 rounded-lg transition-colors',
        'hover:bg-sky-pale dark:hover:bg-surface-hover focus:outline-none focus:ring-2 focus:ring-sky',
        'text-text-secondary dark:text-slate-300 hover:text-navy dark:hover:text-sky',
        className
      )}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      {iconSvg}
    </button>
  );
};

ThemeToggle.displayName = 'ThemeToggle';
