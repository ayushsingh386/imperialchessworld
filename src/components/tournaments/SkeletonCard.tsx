export function SkeletonCard() {
  return (
    <div className="rounded-[2rem] border border-border/40 bg-surface/30 overflow-hidden animate-pulse">
      <div className="h-44 bg-muted" />
      <div className="p-6 space-y-3">
        <div className="flex gap-2">
          <div className="h-5 w-16 rounded-full bg-muted" />
          <div className="h-5 w-20 rounded-full bg-muted" />
        </div>
        <div className="h-5 w-3/4 rounded bg-muted" />
        <div className="h-4 w-1/2 rounded bg-muted" />
        <div className="h-4 w-2/3 rounded bg-muted" />
        <div className="h-10 w-full rounded-xl bg-muted mt-4" />
      </div>
    </div>
  );
}
