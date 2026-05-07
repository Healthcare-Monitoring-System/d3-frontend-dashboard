/**
 * SparkLine Component - MediPulse Design System
 * Mini line chart for 24-hour trends (compact visualization)
 */

'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';

export interface SparkLineProps {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
  showDots?: boolean;
  strokeWidth?: number;
  className?: string;
}

export const SparkLine = React.memo<SparkLineProps>(({
  data,
  width = 290,
  height = 80,
  color = 'var(--color-navy)',
  showDots = false,
  strokeWidth = 1,
  className,
}) => {
  if (!data || data.length === 0) {
    return (
      <div className={cn('flex items-center justify-center', className)} style={{ width, height }}>
        <span className="text-xs text-text-muted">No data</span>
      </div>
    );
  }

  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min;
  const allSame = range === 0;
  const allZero = allSame && max === 0;

  const padding = 4;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  // Generate SVG path
  const points = data.map((value, index) => {
    const x = padding + (index / (data.length - 1)) * chartWidth;
    let y: number;
    if (allZero) {
      // 0 sits at the bottom of the chart
      y = padding + chartHeight;
    } else if (allSame) {
      // Constant non-zero value → flat line in the centre
      y = padding + chartHeight / 2;
    } else {
      y = padding + chartHeight - ((value - min) / range) * chartHeight;
    }
    return { x, y, value };
  });

  const pathData = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x},${point.y}`)
    .join(' ');

  // Generate area path (optional background)
  const areaPathData = `${pathData} L ${width - padding},${height - padding} L ${padding},${height - padding} Z`;

  return (
    <div
      className={cn('inline-block max-w-full', className)}
      style={{ width, height }}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="h-full w-full overflow-visible"
        aria-hidden="true"
        focusable="false"
      >
        {/* Area fill */}
        <path
          d={areaPathData}
          fill={color}
          fillOpacity={0.1}
        />
        
        {/* Line */}
        <path
          d={pathData}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        
        {/* Dots */}
        {showDots &&
          points.map((point, index) => (
            <circle
              key={index}
              cx={point.x}
              cy={point.y}
              r={2}
              fill={color}
            />
          ))}
      </svg>
    </div>
  );
});

SparkLine.displayName = 'SparkLine';
