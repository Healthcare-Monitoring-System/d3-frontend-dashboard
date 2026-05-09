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
  const hasData = data.length > 0;
  const min = hasData ? Math.min(...data).toFixed(decimals) : 'No data';
  const max = hasData ? Math.max(...data).toFixed(decimals) : 'No data';

  return (
    <div className="rounded-xl border border-card-border bg-surface px-4 py-4 shadow-xs">
      <div className="mb-3 space-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-text-secondary">
          {label}
        </p>
        <p className="text-xs text-text-muted">
          {hasData ? (
            <>
              Min{' '}
              <span className="font-semibold text-text-primary">
                {min}
              </span>
              {' '}/ Max{' '}
              <span className="font-semibold text-text-primary">
                {max}
              </span>{' '}
              {unit}
            </>
          ) : (
            <span className="font-semibold text-text-primary">No data</span>
          )}
        </p>
      </div>
      <div className="flex justify-center rounded-lg bg-surface-muted/70 px-2 py-3">
        <SparkLine data={data} color={color} />
      </div>
    </div>
  );
}
