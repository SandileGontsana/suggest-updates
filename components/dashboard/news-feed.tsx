'use client'

interface NewsFeedProps {
  headlines: string[]
}

export function NewsFeed({ headlines }: NewsFeedProps) {
  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <h2 className="text-lg font-semibold text-foreground mb-4">Trending News</h2>
      <div className="space-y-3">
        {headlines.length > 0 ? (
          headlines.map((h, i) => (
            <div key={i} className="bg-secondary p-4 rounded-lg border border-border text-sm text-foreground/80">
              {h}
            </div>
          ))
        ) : (
          <div className="text-muted-foreground italic">No region-specific news found. Try Global.</div>
        )}
      </div>
    </div>
  )
}
