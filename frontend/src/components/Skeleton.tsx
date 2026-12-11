export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="divide-y divide-slate-100" aria-label="Loading students" role="status">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 px-5 py-4">
          <div className="skeleton h-9 w-9 rounded-full" />
          <div className="flex-1 space-y-2">
            <div className="skeleton h-3.5 w-40" />
            <div className="skeleton h-3 w-56" />
          </div>
          <div className="skeleton hidden h-6 w-24 rounded-full sm:block" />
          <div className="skeleton hidden h-3.5 w-28 md:block" />
          <div className="skeleton hidden h-3.5 w-20 lg:block" />
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="card p-5" role="status" aria-label="Loading">
      <div className="skeleton mb-4 h-3 w-24" />
      <div className="skeleton mb-2 h-8 w-20" />
      <div className="skeleton h-3 w-32" />
    </div>
  );
}

export function ChartSkeleton({ height = 'h-64' }: { height?: string }) {
  return (
    <div className={`flex ${height} items-end gap-3 px-2 pt-6`} role="status" aria-label="Loading chart">
      {[40, 65, 45, 80, 55, 72].map((value, index) => (
        <div key={index} className="skeleton flex-1" style={{ height: `${value}%` }} />
      ))}
    </div>
  );
}
