/**
 * LineChart Component - MediPulse Design System
 * Recharts line chart with area fill for vital trends
 * Supports 5m/1h/24h time ranges
 */

'use client';

import React, { useMemo, useState, useEffect } from 'react';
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

/** Controls the time-based X axis with fixed tick intervals:
 *  '5m'  → ticks every 1 min
 *  '1h'  → ticks every 10 min
 *  '24h' → ticks every 4 h
 *  'day' → ticks every 2 h (full calendar day)
 */
export type ChartTimeRange = '5m' | '1h' | '24h' | 'day';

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
  /** When set, switches to a numeric time axis with proper tick intervals */
  timeRange?: ChartTimeRange;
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
  timeRange,
}) => {
  // Detect whether data spans more than one calendar day
  const isMultiDay = useMemo(() => {
    if (data.length < 2) return false;
    const first = new Date(data[0].timestamp);
    const last  = new Date(data[data.length - 1].timestamp);
    return first.toDateString() !== last.toDateString();
  }, [data]);

  const formatAxisTick = (ts: string | number | Date) => {
    const date =
      typeof ts === 'string' || typeof ts === 'number' ? new Date(ts) : ts;
    if (isMultiDay) {
      // "May 12 14:30" style
      return date.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
    }
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  // ── Time-based axis helpers ─────────────────────────────────────────────
  const INTERVAL_MS: Record<ChartTimeRange, number> = {
    '5m':  1  * 60 * 1000,
    '1h':  10 * 60 * 1000,
    '24h': 4  * 60 * 60 * 1000,
    'day': 2  * 60 * 60 * 1000,
  };

  // Live clock — updates every 30 s so the sliding window moves with real time.
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    if (!timeRange || timeRange === 'day') return;
    // 5m: update every 10s so the window advances visibly
    // 1h/24h: every 30s is fine (10-min / 4-h ticks don't need sub-minute precision)
    const interval = timeRange === '5m' ? 10_000 : 30_000;
    const id = setInterval(() => setNowMs(Date.now()), interval);
    return () => clearInterval(id);
  }, [timeRange]);

  const timeDomain = useMemo((): [number, number] | undefined => {
    if (!timeRange) return undefined;
    if (timeRange === 'day') {
      const refDate = data.length > 0 ? new Date(data[0].timestamp) : new Date();
      const midnight = new Date(refDate);
      midnight.setHours(0, 0, 0, 0);
      return [midnight.getTime(), midnight.getTime() + 24 * 60 * 60 * 1000];
    }
    const RANGE_MS: Record<string, number> = { '5m': 5*60*1000, '1h': 60*60*1000, '24h': 24*60*60*1000 };
    return [nowMs - RANGE_MS[timeRange], nowMs];
  }, [timeRange, nowMs, data]);

  const timeTicks = useMemo((): number[] | undefined => {
    if (!timeDomain || !timeRange) return undefined;
    const [start, end] = timeDomain;
    const step = INTERVAL_MS[timeRange];
    // Align first tick to the next clean step boundary so labels always show
    // whole minutes/hours (e.g. 1:31, 1:32 ... not 1:30:23, 1:31:23)
    const alignedStart = Math.ceil(start / step) * step;
    const ticks: number[] = [];
    for (let t = alignedStart; t <= end; t += step) ticks.push(t);
    return ticks;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeDomain, timeRange]);

  const tickFormatter = (ts: number): string => {
    const d = new Date(ts);
    const h = d.getHours().toString().padStart(2, '0');
    const m = d.getMinutes().toString().padStart(2, '0');
    if (timeRange === '5m' || timeRange === '1h') return `${h}:${m}`;
    return `${h}:00`;
  };

  // Transform data to include numeric ts (for time axis) and formatted label
  const chartData = data.map((point) => {
    const pointRecord = point as unknown as Record<string, string | number | Date | undefined>;
    return {
      ...point,
      ts: new Date(point.timestamp).getTime(),
      formattedTime: formatAxisTick(pointRecord[timestampKey] ?? point.timestamp),
    };
  });

  return (
    <div className={cn('bg-surface rounded-xl border border-card-border p-4', className)}>
      {title && <h3 className="text-lg font-heading font-semibold text-text-primary mb-4">{title}</h3>}

      <ResponsiveContainer width="100%" height={height} minWidth={0} minHeight={0}>
        <RechartsLineChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          {showGrid && (
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-chart-grid)" vertical={false} />
          )}
          {timeRange ? (
            <XAxis
              dataKey="ts"
              type="number"
              scale="time"
              domain={timeDomain}
              ticks={timeTicks}
              tickFormatter={tickFormatter}
              stroke="var(--color-chart-axis)"
              style={{ fontSize: '11px' }}
              tickLine={false}
              minTickGap={50}
            />
          ) : (
            <XAxis
              dataKey="formattedTime"
              stroke="var(--color-chart-axis)"
              style={{ fontSize: isMultiDay ? '10px' : '12px' }}
              tickLine={false}
              interval="preserveStartEnd"
              minTickGap={isMultiDay ? 80 : 50}
              angle={isMultiDay ? -25 : 0}
              textAnchor={isMultiDay ? 'end' : 'middle'}
              height={isMultiDay ? 40 : 30}
            />
          )}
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
            animationDuration={300}
            connectNulls={false}
          />
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  );
};

LineChart.displayName = 'LineChart';
