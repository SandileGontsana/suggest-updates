'use client'

import { Brain } from 'lucide-react'

interface ZensarAIInsightProps {
  headlines: string[]
}

export function ZensarAIInsight({ headlines }: ZensarAIInsightProps) {
  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <Brain className="w-5 h-5 text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Zensar AI Insight</h2>
      </div>
      <div className="space-y-3">
        {headlines.length > 0 ? (
          headlines.slice(0, 2).map((h, i) => (
            <div key={i} className="p-3 bg-secondary rounded-lg border border-primary/20 text-sm text-foreground/80">
              <span className="text-primary font-bold">Strategy:</span> Leverage {h.split(' ')[0]} expansion to pitch automated cloud governance.
            </div>
          ))
        ) : (
          <div className="p-3 bg-secondary rounded-lg border border-primary/20 text-sm text-foreground/80">
            Scanning market signals for strategic recommendations...
          </div>
        )}
      </div>
    </div>
  )
}
