'use client'

import { TrendingUp, ChevronDown, Check, RefreshCw } from 'lucide-react'
import { Region, REGIONS } from '@/lib/types'
import { ThemeToggle } from '@/components/theme-toggle'
import { SentimentAlerts } from './sentiment-alerts'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'

interface NavBarProps {
  region: Region
  onRegionChange: (region: Region) => void
  isLive?: boolean
  onRefresh?: () => void
  isRefreshing?: boolean
  platformData?: Array<{ name: string; negative: number; positive: number }>
}

export function NavBar({ region, onRegionChange, isLive = false, onRefresh, isRefreshing, platformData }: NavBarProps) {
  return (
    <nav className="flex items-center justify-between px-4 md:px-6 py-4 bg-card border-b border-border">
      <div className="flex items-center gap-2 md:gap-3">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
          <TrendingUp className="w-5 h-5 text-primary-foreground" />
        </div>
        <h1 className="text-lg md:text-xl font-bold text-foreground tracking-tight">Zensar Pulse</h1>
        {isLive && (
          <div className="hidden sm:flex items-center gap-1.5 ml-2 px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
            <div className="w-2 h-2 bg-emerald-500 rounded-full live-indicator" />
            <span className="text-[10px] font-bold text-emerald-500 uppercase">Live</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 md:gap-3">
        {/* Mobile Region Dropdown */}
        <div className="md:hidden">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1">
                {region}
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {REGIONS.map((r) => (
                <DropdownMenuItem
                  key={r}
                  onClick={() => onRegionChange(r)}
                  className="flex items-center justify-between"
                >
                  {r}
                  {region === r && <Check className="h-4 w-4 ml-2" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Desktop Region Tabs */}
        <div className="hidden md:flex items-center gap-1 bg-secondary rounded-lg p-1">
          {REGIONS.map((r) => (
            <button
              key={r}
              onClick={() => onRegionChange(r)}
              className={`px-3 py-1.5 text-sm rounded-md font-medium transition-all ${
                region === r 
                  ? 'bg-primary/20 text-primary' 
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        {/* Refresh Button */}
        {onRefresh && (
          <Button 
            variant="ghost" 
            size="icon"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="h-9 w-9"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="sr-only">Refresh data</span>
          </Button>
        )}

        {/* Sentiment Alerts */}
        {platformData && platformData.length > 0 && (
          <SentimentAlerts platforms={platformData} />
        )}

        <ThemeToggle />
      </div>
    </nav>
  )
}
