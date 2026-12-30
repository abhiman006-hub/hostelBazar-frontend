export default function SkeletonCard() {
  return (
    <div className="card overflow-hidden animate-pulse" aria-hidden="true">
      <div className="aspect-[4/3] w-full bg-slate-200/70" />
      <div className="space-y-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="h-5 w-20 rounded-full bg-slate-200/70" />
          <div className="h-4 w-16 rounded-full bg-slate-200/70" />
        </div>
        <div className="h-5 w-3/4 rounded-md bg-slate-200/80" />
        <div className="h-6 w-24 rounded-md bg-slate-200/80" />
        <div className="space-y-2 border-t border-slate-100 pt-3">
          <div className="h-3.5 w-1/2 rounded bg-slate-200/70" />
          <div className="h-3.5 w-2/3 rounded bg-slate-200/70" />
        </div>
        <div className="h-9 w-full rounded-xl bg-slate-200/70" />
      </div>
    </div>
  );
}
