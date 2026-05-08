import { Card } from '@/components/ui/Card';
import {
  Skeleton,
  SkeletonChart,
  SkeletonTable,
} from '@/components/notifications/Skeleton';

export default function Loading() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Card variant="elevated" padding="lg">
        <div className="mb-6 flex items-center gap-3">
          <Skeleton className="h-9 w-9 rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-4 w-72 max-w-full" />
          </div>
        </div>
        <div className="mb-5 grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
        </div>
        <Skeleton className="mb-5 h-28 w-full rounded-xl" />
        <div className="flex justify-end gap-3">
          <Skeleton className="h-10 w-28 rounded-xl" />
          <Skeleton className="h-10 w-36 rounded-xl" />
        </div>
      </Card>
      <Card variant="bordered" padding="lg">
        <div className="mb-5 grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)]">
          <SkeletonChart className="min-h-[14rem]" />
          <div className="space-y-3">
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        </div>
        <SkeletonTable rows={4} columns={5} />
      </Card>
    </div>
  );
}
