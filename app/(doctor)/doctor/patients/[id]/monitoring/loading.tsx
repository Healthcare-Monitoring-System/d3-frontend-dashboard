import { Card } from '@/components/ui/Card';
import {
  Skeleton,
  SkeletonChart,
} from '@/components/notifications/Skeleton';

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Skeleton className="h-11 w-11 rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-52" />
          </div>
        </div>
        <div className="flex gap-3">
          <Skeleton className="h-7 w-16 rounded-full" />
          <Skeleton className="h-9 w-28 rounded-xl" />
        </div>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        {Array.from({ length: 3 }).map((_, index) => (
          <Card key={index} padding="none" className="overflow-hidden">
            <div className="flex flex-col gap-2 px-4 pb-2 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <Skeleton className="h-5 w-40" />
              <div className="flex items-center gap-3">
                <Skeleton className="h-7 w-16" />
                <Skeleton className="h-8 w-28 rounded-lg" />
              </div>
            </div>
            <div className="px-2 pb-2">
              <SkeletonChart height={190} />
            </div>
            <div className="px-4 pb-3">
              <Skeleton className="h-4 w-36" />
            </div>
          </Card>
        ))}
      </div>
      <Card padding="md">
        <Skeleton className="mb-4 h-6 w-44" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
        </div>
      </Card>
    </div>
  );
}
