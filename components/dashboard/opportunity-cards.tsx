'use client'

import { Target } from 'lucide-react'

interface Opportunity {
  company: string
  industry: string
  need: string
  urgency: string
}

interface OpportunityCardsProps {
  region: string
  opportunities: Opportunity[]
}

export function OpportunityCards({ region, opportunities }: OpportunityCardsProps) {
  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Target className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Who Needs Zensar: {region}</h2>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {opportunities.map((opp, i) => (
          <div key={i} className="bg-secondary border border-border p-4 rounded-lg hover:border-primary/40 transition-all">
            <div className="flex justify-between items-start mb-2">
              <span className="font-bold text-foreground">{opp.company}</span>
              <span className="text-[10px] text-destructive bg-destructive/10 px-2 py-0.5 rounded">{opp.urgency}</span>
            </div>
            <p className="text-xs text-primary mb-2">{opp.industry}</p>
            <p className="text-sm text-muted-foreground italic">&quot;{opp.need}&quot;</p>
          </div>
        ))}
      </div>
    </div>
  )
}
