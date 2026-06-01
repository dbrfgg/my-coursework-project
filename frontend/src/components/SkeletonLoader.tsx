const skeletonItems = [1, 2, 3];

export function SkeletonLoader() {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {skeletonItems.map((item) => (
        <div
          key={item}
          className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-slate-900/70 p-5 shadow-glow backdrop-blur"
        >
          <div className="animate-pulse space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-3">
                <div className="h-3 w-28 rounded-full bg-slate-700/70" />
                <div className="h-7 w-40 rounded-full bg-slate-700/70" />
              </div>
              <div className="h-8 w-20 rounded-full bg-cyan-400/10" />
            </div>

            <div className="space-y-2">
              <div className="h-3 w-full rounded-full bg-slate-700/70" />
              <div className="h-3 w-11/12 rounded-full bg-slate-700/70" />
              <div className="h-3 w-10/12 rounded-full bg-slate-700/70" />
              <div className="h-3 w-8/12 rounded-full bg-slate-700/70" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
