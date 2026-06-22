export default function Loading() {
  return (
    <div className="w-full max-w-app h-dvh flex flex-col px-4 pt-7">
      <div className="mb-4 h-10 w-32 bg-primary-bg rounded-xl animate-pulse" />
      <div className="shrink-0 mb-3 h-28 bg-surface rounded-xl shadow-card animate-pulse" />
      <div className="shrink-0 mb-3 h-14 bg-surface rounded-xl shadow-card animate-pulse" />
      <div className="shrink-0 mb-2.5 h-11 bg-surface rounded-xl shadow-card animate-pulse" />
      <div className="shrink-0 mb-2.5 h-5 w-40 bg-primary-bg rounded animate-pulse" />
      <div className="flex flex-col gap-2.5 flex-1">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-14 bg-surface rounded-xl animate-pulse" />
        ))}
      </div>
    </div>
  )
}
