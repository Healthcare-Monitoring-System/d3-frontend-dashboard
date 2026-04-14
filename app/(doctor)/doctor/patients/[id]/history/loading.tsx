import { Card } from '@/components/ui/Card';
import {
  Skeleton,
  SkeletonChart,
  SkeletonTable,
} from '@/components/notifications/Skeleton';

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <Card padding="md">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Skeleton className="h-11 w-11 rounded-xl" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-52" />
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Skeleton className="h-9 w-32 rounded-lg" />
            <Skeleton className="h-9 w-32 rounded-lg" />
            <Skeleton className="h-9 w-32 rounded-lg" />
          </div>
        </div>
      </Card>
      <section className="space-y-4">
        <Skeleton className="h-6 w-36" />
        <Card padding="md"><SkeletonChart height={160} /></Card>
        <Card padding="md"><SkeletonChart height={160} /></Card>
        <Card padding="md"><SkeletonChart height={160} /></Card>
      </section>
      <section className="space-y-3">
        <Skeleton className="h-6 w-32" />
        <Card padding="md"><SkeletonTable rows={3} columns={1} /></Card>
      </section>
      <section className="space-y-3">
        <Skeleton className="h-6 w-24" />
        <SkeletonTable rows={4} columns={4} />
      </section>
      <section className="space-y-3">
        <Skeleton className="h-6 w-40" />
        <SkeletonTable rows={4} columns={4} />
      </section>
    </div>
  );
}
