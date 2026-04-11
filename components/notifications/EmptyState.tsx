/**
 * EmptyState Component - D3 Healthcare Design System
 * Displays "No Data Found" message with optional icon and action button
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/Button';

export interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No Data Found',
  description = 'There is no data to display at this time.',
  icon,
  actionLabel,
  onAction,
  className,
}) => {
  const defaultIcon = (
    <svg className="w-16 h-16 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
    </svg>
  );

  return (
    <div className={cn('flex flex-col items-center justify-center py-12 px-4 text-center', className)}>
      {/* Icon */}
      <div className="mb-4">{icon || defaultIcon}</div>

      {/* Title */}
      <h3 className="text-lg font-heading font-semibold text-text-primary mb-2">{title}</h3>

      {/* Description */}
      {description && (
        <p className="text-sm text-text-muted max-w-md mb-6">{description}</p>
      )}

      {/* Action Button */}
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="primary">
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

EmptyState.displayName = 'EmptyState';

// Preset empty states for common scenarios
export const EmptyPatientList: React.FC<{ onAddPatient?: () => void }> = ({ onAddPatient }) => (
  <EmptyState
    title="No Patients Assigned"
    description="You don't have any patients assigned to you yet. Contact your administrator to get started."
    icon={
      <svg className="w-16 h-16 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    }
    actionLabel={onAddPatient ? 'Request Assignment' : undefined}
    onAction={onAddPatient}
  />
);

export const EmptyAlertList: React.FC = () => (
  <EmptyState
    title="No Alerts"
    description="All clear! There are no active alerts at this time."
    icon={
      <svg className="w-16 h-16 text-status-normal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    }
  />
);

export const EmptyDeviceList: React.FC<{ onAddDevice?: () => void }> = ({ onAddDevice }) => (
  <EmptyState
    title="No Devices Configured"
    description="Add monitoring devices to start tracking patient vitals in real-time."
    icon={
      <svg className="w-16 h-16 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
      </svg>
    }
    actionLabel={onAddDevice ? 'Add Device' : undefined}
    onAction={onAddDevice}
  />
);
