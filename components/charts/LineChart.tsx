/**
 * LineChart Component - D3 Healthcare Design System
 * Recharts line chart with area fill for vital trends
 * Supports 5m/1h/24h time ranges
 */

'use client';

import React from 'react';
import {
  LineChart as RechartsLineChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { cn } from '@/lib/utils/cn';

export interface DataPoint {
  timestamp: string | Date;
  value: number;
  label?: string;
}

export interface LineChartProps {
  data: DataPoint[];
  title?: string;
  yAxisLabel?: string;
  valueKey?: string;
  timestampKey?: string;
  color?: string;
  showArea?: boolean;
  showGrid?: boolean;
  showLegend?: boolean;
  height?: number;
  normalRange?: { min: number; max: number };
  showDots?: boolean;
  className?: string;
}

interface ChartPoint extends DataPoint {
  formattedTime: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ChartPoint }>;
  valueKey: string;
  yAxisLabel?: string;
  normalRange?: { min: number; max: number };
}

function CustomTooltip({
  active,
  payload,
  valueKey,
  yAxisLabel,
  normalRange,
}: CustomTooltipProps) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const point = data as ChartPoint & Record<string, string | number | Date | undefined>;
    const value = point[valueKey];
    const numericValue = typeof value === 'number' ? value : Number(value);
    const isNormal = normalRange
      ? numericValue >= normalRange.min && numericValue <= normalRange.max
      : true;

    return (
      <div className="rounded-lg border border-card-border bg-surface p-3 shadow-lg">
        <p className="mb-1 text-xs text-text-muted">{data.formattedTime}</p>
        <p className={cn('text-sm font-semibold', isNormal ? 'text-normal' : 'text-warning')}>
          {yAxisLabel ? `${yAxisLabel}: ` : ''}{String(value)}
        </p>
        {data.label && <p className="mt-1 text-xs text-text-secondary">{data.label}</p>}
      </div>
    );
  }

  return null;
}

export const LineChart: React.FC<LineChartProps> = ({
  data,
  title,
  yAxisLabel,
  valueKey = 'value',
  timestampKey = 'timestamp',
  color = 'var(--color-navy)', // Navy
  showArea = true,
  showGrid = true,
  showLegend = false,
  showDots = false,
  height = 300,
  normalRange,
  className,
}) => {
  // Format timestamp for display
  const formatTimestamp = (timestamp: string | number | Date) => {
    const date =
      typeof timestamp === 'string' || typeof timestamp === 'number'
        ? new Date(timestamp)
        : timestamp;
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  // Transform data to include formatted labels
  const chartData = data.map((point) => {
    const pointRecord = point as unknown as Record<string, string | number | Date | undefined>;

    return {
      ...point,
      formattedTime: formatTimestamp(pointRecord[timestampKey] ?? point.timestamp),
    };
  });

  return (
    <div className={cn('bg-surface rounded-xl border border-card-border p-4', className)}>
      {title && <h3 className="text-lg font-heading font-semibold text-text-primary mb-4">{title}</h3>}
      
      <ResponsiveContainer width="100%" height={height}>
        <RechartsLineChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          {showGrid && (
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-chart-grid)" vertical={false} />
          )}
          <XAxis
            dataKey="formattedTime"
            stroke="var(--color-chart-axis)"
            style={{ fontSize: '12px' }}
            tickLine={false}
          />
          <YAxis
            stroke="var(--color-chart-axis)"
            style={{ fontSize: '12px' }}
            tickLine={false}
            axisLine={false}
            label={yAxisLabel ? { value: yAxisLabel, angle: -90, position: 'insideLeft', style: { fontSize: '12px', fill: 'var(--color-chart-axis)' } } : undefined}
          />
          <Tooltip
            content={
              <CustomTooltip
                valueKey={valueKey}
                yAxisLabel={yAxisLabel}
                normalRange={normalRange}
              />
            }
          />
          {showLegend && (
            <Legend
              wrapperStyle={{ fontSize: '12px', color: 'var(--color-text-secondary)', paddingTop: 8 }}
              iconType="circle"
            />
          )}
          
          {/* Normal range reference area */}
          {normalRange && (
            <>
              <defs>
                <linearGradient id="normalRangeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-chart-quaternary)" stopOpacity={0.1} />
                  <stop offset="100%" stopColor="var(--color-chart-quaternary)" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              {/* This would typically be a ReferenceArea but simplified for clarity */}
            </>
          )}
          
          {showArea && (
            <defs>
              <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0.05} />
              </linearGradient>
            </defs>
          )}
          
          {showArea && (
            <Area
              type="monotone"
              dataKey={valueKey}
              stroke={color}
              strokeWidth={2}
              fill="url(#colorValue)"
              animationDuration={500}
            />
          )}
          
          <Line
            type="monotone"
            dataKey={valueKey}
            stroke={color}
            strokeWidth={2}
            dot={showDots ? { fill: color, r: 3 } : false}
            activeDot={{ r: 5, fill: color }}
            animationDuration={500}
          />
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  );
};

LineChart.displayName = 'LineChart';
