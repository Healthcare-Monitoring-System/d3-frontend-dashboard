/**
 * TopBar Component - D3 Healthcare Design System
 * Mobile-only top bar with hamburger menu
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';

export interface TopBarProps {
  onMenuClick: () => void;
  title?: string;
  className?: string;
}

export const TopBar: React.FC<TopBarProps> = ({ onMenuClick, title, className }) => {
  return (
    <div className={cn('lg:hidden sticky top-0 z-30 bg-surface border-b border-card-border shadow-sm', className)}>
      <div className="flex items-center justify-between px-4 h-16">
        {/* Hamburger Menu Button */}
        <button
          onClick={onMenuClick}
          className="p-2 -ml-2 hover:bg-sky-pale rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-sky"
          aria-label="Open menu"
        >
          <svg className="w-6 h-6 text-text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* Logo & Title */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-linear-to-br from-navy to-sky flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20 6h-2.18c.07-.44.18-.88.18-1.25C18 3.12 16.88 2 15.5 2c-.74 0-1.39.28-1.84.7L12 4.34 10.34 2.7C9.89 2.28 9.24 2 8.5 2 7.12 2 6 3.12 6 4.5c0 .37.11.81.18 1.25H4c-1.1 0-2 .9-2 2v3c0 .55.45 1 1 1h17c.55 0 1-.45 1-1V8c0-1.1-.9-2-2-2z"/>
              <path d="M11 13H4v6c0 1.1.9 2 2 2h5v-8zm9 0h-7v8h5c1.1 0 2-.9 2-2v-6z"/>
            </svg>
          </div>
          {title && <span className="font-heading font-semibold text-text-primary">{title}</span>}
        </div>

        {/* Spacer for balance */}
        <div className="w-10" />
      </div>
    </div>
  );
};

TopBar.displayName = 'TopBar';
