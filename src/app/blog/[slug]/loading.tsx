export default function Loading() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <div className="flex-1 pt-28 md:pt-40 pb-20 px-4 md:px-6">
        <div className="max-w-2xl mx-auto space-y-8 animate-pulse">
          <div className="h-3 w-20 bg-foreground/10 rounded" />
          <div className="space-y-3">
            <div className="h-8 w-3/4 bg-foreground/10 rounded" />
            <div className="h-8 w-1/2 bg-foreground/10 rounded" />
          </div>
          <div className="h-4 w-full bg-foreground/10 rounded" />
          <div className="h-4 w-5/6 bg-foreground/10 rounded" />
          <div className="space-y-3 pt-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-4 bg-foreground/10 rounded" style={{ width: `${85 + (i % 3) * 5}%` }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
