'use client'

import { useState, useEffect } from 'react'
import { AlertTriangle, Bell, BellOff, X, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu'

interface Alert {
  id: string
  type: 'warning' | 'critical' | 'info'
  platform: string
  message: string
  timestamp: Date
  dismissed: boolean
}

interface SentimentAlertsProps {
  negativeSentimentThreshold?: number
  platforms: Array<{
    name: string
    negative: number
    positive: number
  }>
}

export function SentimentAlerts({ 
  negativeSentimentThreshold = 25, 
  platforms 
}: SentimentAlertsProps) {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [isEnabled, setIsEnabled] = useState(true)
  const [threshold, setThreshold] = useState(negativeSentimentThreshold)

  // Generate alerts based on platform data
  useEffect(() => {
    if (!isEnabled) return

    const newAlerts: Alert[] = []

    platforms.forEach((platform) => {
      if (platform.negative >= threshold) {
        const severity = platform.negative >= 30 ? 'critical' : 'warning'
        newAlerts.push({
          id: `${platform.name}-${Date.now()}`,
          type: severity,
          platform: platform.name,
          message: `${platform.name} negative sentiment at ${platform.negative}%`,
          timestamp: new Date(),
          dismissed: false,
        })
      }
    })

    if (newAlerts.length > 0) {
      setAlerts((prev) => {
        // Avoid duplicate alerts for the same platform
        const existingPlatforms = prev.filter(a => !a.dismissed).map(a => a.platform)
        const uniqueNewAlerts = newAlerts.filter(a => !existingPlatforms.includes(a.platform))
        return [...prev, ...uniqueNewAlerts]
      })
    }
  }, [platforms, threshold, isEnabled])

  const dismissAlert = (id: string) => {
    setAlerts((prev) => prev.map(a => a.id === id ? { ...a, dismissed: true } : a))
  }

  const clearAllAlerts = () => {
    setAlerts((prev) => prev.map(a => ({ ...a, dismissed: true })))
  }

  const activeAlerts = alerts.filter(a => !a.dismissed)
  const hasActiveAlerts = activeAlerts.length > 0

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative h-9 w-9">
          {isEnabled ? (
            <Bell className="h-4 w-4" />
          ) : (
            <BellOff className="h-4 w-4 text-muted-foreground" />
          )}
          {hasActiveAlerts && isEnabled && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex h-3 w-3 items-center justify-center rounded-full bg-red-500 text-[8px] font-bold text-white">
                {activeAlerts.length}
              </span>
            </span>
          )}
          <span className="sr-only">Sentiment alerts</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Sentiment Alerts</span>
          <div className="flex items-center gap-1">
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-6 px-2 text-xs"
              onClick={() => setIsEnabled(!isEnabled)}
            >
              {isEnabled ? 'Disable' : 'Enable'}
            </Button>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {!isEnabled ? (
          <div className="p-4 text-center text-sm text-muted-foreground">
            <BellOff className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>Alerts are disabled</p>
          </div>
        ) : activeAlerts.length === 0 ? (
          <div className="p-4 text-center text-sm text-muted-foreground">
            <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No active alerts</p>
            <p className="text-xs mt-1">Threshold: {threshold}% negative</p>
          </div>
        ) : (
          <>
            {activeAlerts.slice(0, 5).map((alert) => (
              <div
                key={alert.id}
                className={`p-3 border-l-2 mx-2 my-1 rounded-r ${
                  alert.type === 'critical' 
                    ? 'border-red-500 bg-red-500/10' 
                    : 'border-amber-500 bg-amber-500/10'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className={`h-4 w-4 shrink-0 mt-0.5 ${
                      alert.type === 'critical' ? 'text-red-500' : 'text-amber-500'
                    }`} />
                    <div>
                      <p className="text-xs font-medium text-foreground">{alert.message}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">
                        {alert.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-5 w-5 shrink-0"
                    onClick={() => dismissAlert(alert.id)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
            {activeAlerts.length > 0 && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  className="text-center justify-center text-xs text-muted-foreground"
                  onClick={clearAllAlerts}
                >
                  Clear all alerts
                </DropdownMenuItem>
              </>
            )}
          </>
        )}
        
        <DropdownMenuSeparator />
        <div className="p-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Alert threshold</span>
            <select
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="bg-secondary border border-border rounded px-2 py-1 text-xs"
            >
              <option value={20}>20% negative</option>
              <option value={25}>25% negative</option>
              <option value={30}>30% negative</option>
              <option value={40}>40% negative</option>
            </select>
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
