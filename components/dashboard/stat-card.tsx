'use client'

import { LucideIcon } from 'lucide-react'

interface StatCardProps {
  icon: LucideIcon
  label: string
  value: string
  change: string
}

export function StatCard({ icon: Icon, label, value, change }: StatCardProps) {
  const isPositive = change.startsWith('+') || change.includes('Top') || change.includes('Healthy')
  
  return (
    <div className="bg-card border border-border rounded-xl p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between text-sm text-muted-foreground font-medium">
        <span>{label}</span>
        <Icon className="w-5 h-5 text-primary" />
      </div>
      <div className="flex items-end gap-3">
        <span className="text-3xl font-bold text-foreground">{value}</span>
        <span className={isPositive ? 'text-emerald-400' : 'text-destructive'}>{change}</span>
      </div>
    </div>
  )
}
