/**
 * DeviceStatusCard Component - D3 Healthcare Design System
 * Shows device name, type, connection status, and last sync time
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';

export interface DeviceStatusCardProps {
  deviceName: string;
  deviceType: string;
  status: 'online' | 'offline' | 'warning';
  lastSync: Date | string;
  batteryLevel?: number; // 0-100
  onClick?: () => void;
  className?: string;
}

export const DeviceStatusCard: React.FC<DeviceStatusCardProps> = ({
  deviceName,
  deviceType,
  status,
  lastSync,
  batteryLevel,
  onClick,
  className,
}) => {
  const formatLastSync = (date: Date | string) => {
    const syncDate = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diffMs = now.getTime() - syncDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins === 1) return '1 min ago';
    if (diffMins < 60) return `${diffMins} mins ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours === 1) return '1 hour ago';
    if (diffHours < 24) return `${diffHours} hours ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return 'Yesterday';
    return `${diffDays} days ago`;
  };

  const getDeviceIcon = (type: string) => {
    const lowerType = type.toLowerCase();
    if (lowerType.includes('watch') || lowerType.includes('wearable')) {
      return (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    }
    // Default medical device icon
    return (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
      </svg>
    );
  };

  const getBatteryColor = (level: number) => {
    if (level > 50) return 'text-status-normal';
    if (level > 20) return 'text-status-warning';
    return 'text-status-critical';
  };

  return (
    <Card
      onClick={onClick}
      className={cn(
        'hover:shadow-md transition-shadow',
        onClick && 'cursor-pointer',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        {/* Device Icon & Info */}
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className={cn(
            'w-10 h-10 rounded-lg flex items-center justify-center shrink-0',
            status === 'online' ? 'bg-status-normal-bg text-status-normal' : status === 'warning' ? 'bg-status-warning-bg text-status-warning' : 'bg-slate-bg text-slate'
          )}>
            {getDeviceIcon(deviceType)}
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-text-primary truncate">{deviceName}</h3>
            <p className="text-sm text-text-muted mt-0.5">{deviceType}</p>
            <div className="flex items-center gap-2 mt-2">
              <StatusBadge status={status === 'online' ? 'normal' : status === 'warning' ? 'warning' : 'critical'} />
              <span className="text-xs text-text-muted">{formatLastSync(lastSync)}</span>
            </div>
          </div>
        </div>

        {/* Battery Level */}
        {batteryLevel !== undefined && (
          <div className="flex flex-col items-end gap-1">
            <svg className={cn('w-5 h-5', getBatteryColor(batteryLevel))} fill="currentColor" viewBox="0 0 24 24">
              <path d="M17 6H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-2h2v-4h-2V8c0-1.1-.9-2-2-2zM3 16V8h14v8H3zm14-10V4c0-1.1-.9-2-2-2H9c-1.1 0-2 .9-2 2v2h10z" />
              {batteryLevel > 0 && (
                <rect x="4" y="9" width={`${(batteryLevel / 100) * 13}`} height="6" fill="currentColor" />
              )}
            </svg>
            <span className={cn('text-xs font-medium', getBatteryColor(batteryLevel))}>
              {batteryLevel}%
            </span>
          </div>
        )}
      </div>
    </Card>
  );
};

DeviceStatusCard.displayName = 'DeviceStatusCard';
