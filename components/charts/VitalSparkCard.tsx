import { SparkLine } from './SparkLine';

interface VitalSparkCardProps {
  label: string;
  data: number[];
  color: string;
  unit: string;
  decimals?: number;
}

export function VitalSparkCard({
  label,
  data,
  color,
  unit,
  decimals = 0,
}: VitalSparkCardProps) {
  return (
    <div className="rounded-xl border border-card-border bg-surface px-4 py-4 shadow-xs">
      <div className="mb-3 space-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-text-secondary">
          {label}
        </p>
        <p className="text-xs text-text-muted">
          Min{' '}
          <span className="font-semibold text-text-primary">
            {Math.min(...data).toFixed(decimals)}
          </span>
          {' '}/ Max{' '}
          <span className="font-semibold text-text-primary">
            {Math.max(...data).toFixed(decimals)}
          </span>{' '}
          {unit}
        </p>
      </div>
      <div className="flex justify-center rounded-lg bg-surface-muted/70 px-2 py-3">
        <SparkLine data={data} color={color} />
      </div>
    </div>
  );
}
