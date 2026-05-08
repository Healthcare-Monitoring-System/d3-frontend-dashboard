/**
 * PatientCard Component - MediPulse Design System
 * Displays patient avatar, name, ID, and health status badge
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { getInitials } from '@/lib/utils/getInitials';
import Image from 'next/image';

export interface PatientCardProps {
  patient: {
    id: string;
    name: string;
    avatar?: string;
    age?: number;
    gender?: 'M' | 'F' | 'Other';
    status: 'normal' | 'warning' | 'critical';
    lastUpdate?: Date | string;
  };
  onClick?: () => void;
  showDetails?: boolean;
  className?: string;
}

export const PatientCard: React.FC<PatientCardProps> = React.memo(({
  patient,
  onClick,
  showDetails = true,
  className,
}) => {
  const statusConfig = {
    normal: {
      label: 'Stable',
      badgeStatus: 'normal' as const,
      ringColor: 'ring-status-normal',
    },
    warning: {
      label: 'Watch',
      badgeStatus: 'warning' as const,
      ringColor: 'ring-status-warning',
    },
    critical: {
      label: 'Critical',
      badgeStatus: 'critical' as const,
      ringColor: 'ring-status-critical',
    },
  };

  const config = statusConfig[patient.status];

  const formatLastUpdate = (date?: Date | string) => {
    if (!date) return null;
    const updateDate = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diffMs = now.getTime() - updateDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Updated just now';
    if (diffMins < 60) return `Updated ${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `Updated ${diffHours}h ago`;
    return `Updated ${Math.floor(diffHours / 24)}d ago`;
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!onClick) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onClick();
    }
  };

  return (
    <Card
      onClick={onClick}
      onKeyDown={handleKeyDown}
      tabIndex={onClick ? 0 : undefined}
      role={onClick ? 'button' : undefined}
      className={cn(
        'transition-[box-shadow,transform,border-color] duration-150',
        onClick && 'cursor-pointer hover:-translate-y-px hover:shadow-md focus-visible:outline-none focus-visible:shadow-[var(--shadow-focus)] active:translate-y-0',
        className
      )}
    >
      <div className="flex items-center gap-4">
        {/* Avatar with status ring */}
        <div className="relative shrink-0">
          {patient.avatar ? (
            <Image
              src={patient.avatar}
              alt={patient.name}
              className={cn('w-14 h-14 rounded-full object-cover ring-2', config.ringColor)}
            />
          ) : (
            <div className={cn('w-14 h-14 rounded-full bg-linear-to-br from-navy to-sky flex items-center justify-center text-on-brand font-semibold ring-2', config.ringColor)}>
              {getInitials(patient.name)}
            </div>
          )}
          {/* Status dot */}
          <div className={cn('absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 border-surface', patient.status === 'normal' ? 'bg-normal' : patient.status === 'warning' ? 'bg-warning' : 'bg-critical')} />
        </div>

        {/* Patient Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-text-primary truncate">{patient.name}</h3>
              <p className="text-sm text-text-muted mt-0.5">ID: {patient.id}</p>
            </div>
            <StatusBadge status={config.badgeStatus} />
          </div>

          {showDetails && (
            <div className="flex items-center gap-4 mt-3 text-sm text-text-secondary">
              {patient.age && (
                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {patient.age}y
                </span>
              )}
              {patient.gender && (
                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  {patient.gender}
                </span>
              )}
              {patient.lastUpdate && (
                <span className="text-xs text-text-muted ml-auto">
                  {formatLastUpdate(patient.lastUpdate)}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
});

PatientCard.displayName = 'PatientCard';
