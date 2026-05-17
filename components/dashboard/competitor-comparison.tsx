'use client'

import { Region } from '@/lib/types'

interface CompetitorComparisonProps {
  region: Region
}

export function CompetitorComparison({ region }: CompetitorComparisonProps) {
  const competitors = [
    { name: 'Zensar', sentiment: region === 'South Africa' ? 85 : 78, color: 'bg-primary' },
    { name: 'Wipro', sentiment: region === 'India' ? 75 : 62, color: 'bg-muted-foreground' },
    { name: 'Infosys', sentiment: region === 'USA' ? 80 : 71, color: 'bg-muted-foreground' },
  ]

  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <h2 className="text-lg font-semibold text-foreground mb-4">Competitor Comparison</h2>
      <div className="space-y-4">
        {competitors.map((c) => (
          <div key={c.name}>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-foreground/80">{c.name}</span>
              <span className="text-muted-foreground">{c.sentiment}%</span>
            </div>
            <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
              <div className={`h-full ${c.color}`} style={{ width: `${c.sentiment}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
