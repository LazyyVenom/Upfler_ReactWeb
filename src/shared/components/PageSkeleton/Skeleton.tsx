interface SkeletonLineProps {
  className?: string;
}

export function SkeletonLine({ className = "w-full" }: SkeletonLineProps) {
  return (
    <div
      aria-hidden="true"
      className={`h-3 rounded-md bg-ui-surface-inset animate-pulse ${className}`}
    />
  );
}

interface SkeletonCardProps {
  lines?: number;
  className?: string;
}

export function SkeletonCard({ lines = 2, className = "" }: SkeletonCardProps) {
  return (
    <div
      aria-hidden="true"
      className={`w-full rounded-xl border border-ui-border bg-ui-surface p-3 flex flex-col gap-2 ${className}`}
    >
      <SkeletonLine className="w-1/2" />
      {Array.from({ length: Math.max(0, lines - 1) }, (_, i) => (
        <SkeletonLine key={i} className={i % 2 === 0 ? "w-full" : "w-3/4"} />
      ))}
    </div>
  );
}

interface SkeletonListProps {
  count?: number;
  lines?: number;
  className?: string;
}

export function SkeletonList({ count = 3, lines = 2, className = "" }: SkeletonListProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading"
      className={`w-full flex flex-col gap-2 ${className}`}
    >
      {Array.from({ length: count }, (_, i) => (
        <SkeletonCard key={i} lines={lines} />
      ))}
    </div>
  );
}
