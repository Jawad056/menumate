export const Skeleton = ({ className = '' }: { className?: string }) => <div className={`animate-pulse rounded-2xl bg-line/10 ${className}`} />
export const CardSkeletons = ({ n = 8 }: { n?: number }) => (
  <>{Array.from({ length: n }).map((_, i) => <div key={i} className="card overflow-hidden"><Skeleton className="h-48 rounded-none" /><div className="space-y-3 p-4"><Skeleton className="h-4 w-2/3" /><Skeleton className="h-3 w-full" /><Skeleton className="h-8 w-1/2" /></div></div>)}</>
)
