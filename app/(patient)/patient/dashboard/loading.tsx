import { Card } from '@/components/ui/Card';
import {
  Skeleton,
  SkeletonCard,
  SkeletonChart,
} from '@/components/notifications/Skeleton';

export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 sm:space-y-8 lg:space-y-10">
      <section className="rounded-xl border border-card-border bg-card-bg px-4 py-4 shadow-sm sm:rounded-2xl sm:px-6 sm:py-5 lg:px-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex items-start gap-4">
            <Skeleton className="h-14 w-14 rounded-2xl" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-8 w-52" />
              <Skeleton className="h-4 w-80 max-w-full" />
            </div>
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
      <Card>
        <Skeleton className="mb-4 h-5 w-36" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
        </div>
      </Card>
      <div className="grid gap-4 sm:gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.95fr)]">
        <Card>
          <Skeleton className="mb-4 h-5 w-40" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
            <SkeletonChart height={112} />
            <SkeletonChart height={112} />
            <SkeletonChart height={112} />
          </div>
        </Card>
        <Card>
          <Skeleton className="mb-4 h-5 w-36" />
          <div className="space-y-3">
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
          </div>
        </Card>
      </div>
    </div>
  );
}
