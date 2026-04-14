/**
 * Card Component - D3 Healthcare Design System
 * Glassmorphism card with optional header and footer
 */

import React from 'react';
import { cn } from '@/lib/utils/cn';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'bordered' | 'elevated';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ variant = 'default', padding = 'md', className, children, ...props }, ref) => {
    const variants = {
      default: 'bg-card-bg border border-card-border backdrop-blur-sm shadow-sm',
      bordered: 'bg-surface border border-card-border shadow-xs',
      elevated: 'bg-surface shadow-md border border-card-border',
    };

    const paddings = {
      none: '',
      sm: 'p-4',
      md: 'p-6 lg:p-7',
      lg: 'p-8 lg:p-9',
    };

    return (
      <div
        ref={ref}
        className={cn(
          'rounded-xl lg:rounded-2xl transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md',
          variants[variant],
          paddings[padding],
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

// Card Header
export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
}

export const CardHeader = React.forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ title, description, className, children, ...props }, ref) => {
    return (
      <div ref={ref} className={cn('mb-5 space-y-1.5', className)} {...props}>
        {title && <h3 className="text-xl font-heading font-semibold leading-tight text-text-primary">{title}</h3>}
        {description && <p className="text-sm leading-6 text-text-secondary">{description}</p>}
        {children}
      </div>
    );
  }
);

CardHeader.displayName = 'CardHeader';

// Card Content
export const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    return <div ref={ref} className={cn('', className)} {...props} />;
  }
);

CardContent.displayName = 'CardContent';

// Card Footer
export const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn('mt-5 pt-4 border-t border-card-border flex items-center gap-3', className)}
        {...props}
      />
    );
  }
);

CardFooter.displayName = 'CardFooter';
