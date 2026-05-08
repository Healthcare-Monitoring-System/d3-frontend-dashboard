import { Card } from '@/components/ui/Card';
import {
  Skeleton,
  SkeletonCard,
  SkeletonChart,
  SkeletonTable,
} from '@/components/notifications/Skeleton';

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 sm:space-y-8 lg:space-y-10">
      <section className="rounded-xl border border-card-border bg-card-bg px-4 py-4 shadow-sm sm:rounded-2xl sm:px-6 sm:py-5 lg:px-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-8 w-60" />
            <Skeleton className="h-4 w-96 max-w-full" />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:min-w-[26rem]">
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </div>
        </div>
      </section>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
      <div className="grid gap-4 sm:gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.9fr)]">
        <Card>
          <Skeleton className="mb-4 h-5 w-32" />
          <SkeletonChart className="min-h-[17rem]" />
        </Card>
        <Card>
          <Skeleton className="mb-4 h-5 w-44" />
          <div className="space-y-3">
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
          </div>
        </Card>
      </div>
      <Card>
        <Skeleton className="mb-4 h-5 w-40" />
        <SkeletonTable rows={4} columns={5} />
      </Card>
    </div>
  );
}
