import { Skeleton, SkeletonCard, SkeletonTable } from '@/components/notifications/Skeleton';

/**
 * Admin routes loading skeleton
 */
export default function AdminLoading() {
  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6 animate-fade-in">
      <Skeleton width="30%" height={32} className="rounded-lg" />

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-surface border border-card-border rounded-xl p-5 space-y-3">
            <Skeleton width="50%" height={16} />
            <Skeleton width="40%" height={28} className="rounded-lg" />
            <Skeleton width="60%" height={12} />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SkeletonTable rows={4} />
        <SkeletonCard />
      </div>
    </div>
  );
}
