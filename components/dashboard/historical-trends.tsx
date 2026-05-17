'use client'

import { useState, useEffect, useCallback } from 'react'
import { Calendar, TrendingUp, TrendingDown } from 'lucide-react'
import { useSupabase } from '@/components/supabase-provider'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { format, subDays, parseISO } from 'date-fns'
import type { SocialPlatform } from '@/lib/types'

// Generate mock historical data
function generateMockHistoricalData(days: number) {
  const data = []
  const platforms: SocialPlatform[] = ['twitter', 'linkedin', 'glassdoor', 'reddit', 'youtube', 'instagram']
  
  for (let i = days; i >= 0; i--) {
    const date = format(subDays(new Date(), i), 'yyyy-MM-dd')
    const entry: Record<string, unknown> = { date }
    
    platforms.forEach((platform) => {
      // Generate realistic sentiment scores with some variance
      const baseScore = platform === 'instagram' ? 72 : platform === 'linkedin' ? 65 : 55
      const variance = Math.random() * 20 - 10
      entry[platform] = Math.round(baseScore + variance)
    })
    
    data.push(entry)
  }
  
  return data
}

const PLATFORM_COLORS: Record<SocialPlatform, string> = {
  twitter: '#38bdf8',
  linkedin: '#3b82f6',
  glassdoor: '#10b981',
  reddit: '#f97316',
  youtube: '#ef4444',
  instagram: '#ec4899',
}

interface DateRange {
  label: string
  days: number
}

const DATE_RANGES: DateRange[] = [
  { label: '7D', days: 7 },
  { label: '14D', days: 14 },
  { label: '30D', days: 30 },
  { label: '90D', days: 90 },
]

interface HistoricalTrendsProps {
  selectedPlatforms?: SocialPlatform[]
}

export function HistoricalTrends({ selectedPlatforms }: HistoricalTrendsProps) {
  const [dateRange, setDateRange] = useState<DateRange>(DATE_RANGES[1])
  const [data, setData] = useState<Record<string, unknown>[]>([])
  const [loading, setLoading] = useState(true)
  const [activePlatforms, setActivePlatforms] = useState<SocialPlatform[]>(
    selectedPlatforms || ['twitter', 'linkedin', 'glassdoor', 'reddit', 'youtube', 'instagram']
  )
  const supabase = useSupabase()

  const fetchHistoricalData = useCallback(async () => {
    setLoading(true)
    
    // If Supabase is not configured, use mock data
    if (!supabase) {
      setData(generateMockHistoricalData(dateRange.days))
      setLoading(false)
      return
    }
    
    try {
      const startDate = format(subDays(new Date(), dateRange.days), 'yyyy-MM-dd')
      
      const { data: historyData, error } = await supabase
        .from('sentiment_history')
        .select('*')
        .gte('date', startDate)
        .order('date', { ascending: true })

      if (error) throw error

      if (historyData && historyData.length > 0) {
        // Transform database data to chart format
        const groupedByDate: Record<string, Record<string, unknown>> = {}
        
        historyData.forEach((item) => {
          if (!groupedByDate[item.date]) {
            groupedByDate[item.date] = { date: item.date }
          }
          const total = item.total_posts || 1
          const positiveRatio = (item.positive_count / total) * 100
          groupedByDate[item.date][item.platform] = Math.round(positiveRatio)
        })
        
        setData(Object.values(groupedByDate))
      } else {
        // Use mock data if no database records
        setData(generateMockHistoricalData(dateRange.days))
      }
    } catch (error) {
      console.error('Error fetching historical data:', error)
      setData(generateMockHistoricalData(dateRange.days))
    } finally {
      setLoading(false)
    }
  }, [dateRange.days, supabase])

  useEffect(() => {
    fetchHistoricalData()
  }, [fetchHistoricalData])

  // Calculate trend
  const calculateTrend = () => {
    if (data.length < 2) return { direction: 'neutral', value: 0 }
    
    const firstAvg = activePlatforms.reduce((sum, p) => sum + (Number(data[0]?.[p]) || 0), 0) / activePlatforms.length
    const lastAvg = activePlatforms.reduce((sum, p) => sum + (Number(data[data.length - 1]?.[p]) || 0), 0) / activePlatforms.length
    
    const diff = lastAvg - firstAvg
    return {
      direction: diff > 0 ? 'up' : diff < 0 ? 'down' : 'neutral',
      value: Math.abs(diff).toFixed(1)
    }
  }

  const trend = calculateTrend()

  const togglePlatform = (platform: SocialPlatform) => {
    setActivePlatforms((prev) =>
      prev.includes(platform)
        ? prev.filter((p) => p !== platform)
        : [...prev, platform]
    )
  }

  return (
    <div className="bg-card border border-border rounded-xl p-5 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Historical Trends</h2>
          <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${
            trend.direction === 'up' 
              ? 'bg-emerald-500/10 text-emerald-500' 
              : trend.direction === 'down' 
              ? 'bg-red-500/10 text-red-500' 
              : 'bg-muted text-muted-foreground'
          }`}>
            {trend.direction === 'up' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {trend.value}%
          </div>
        </div>

        {/* Date Range Selector */}
        <div className="flex items-center gap-1 bg-secondary rounded-lg p-1">
          {DATE_RANGES.map((range) => (
            <button
              key={range.label}
              onClick={() => setDateRange(range)}
              className={`px-3 py-1.5 text-xs rounded-md font-medium transition-all ${
                dateRange.label === range.label
                  ? 'bg-primary/20 text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {/* Platform Toggles */}
      <div className="flex flex-wrap gap-2">
        {(Object.keys(PLATFORM_COLORS) as SocialPlatform[]).map((platform) => (
          <button
            key={platform}
            onClick={() => togglePlatform(platform)}
            className={`px-3 py-1 rounded-full text-[10px] font-bold border transition-all capitalize ${
              activePlatforms.includes(platform)
                ? 'border-transparent text-white'
                : 'bg-secondary border-border text-muted-foreground'
            }`}
            style={{
              backgroundColor: activePlatforms.includes(platform) ? PLATFORM_COLORS[platform] : undefined,
            }}
          >
            {platform}
          </button>
        ))}
      </div>

      {/* Chart */}
      <div className="h-[300px] w-full">
        {loading ? (
          <div className="h-full flex items-center justify-center text-muted-foreground">
            Loading trend data...
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                dataKey="date"
                stroke="hsl(var(--muted-foreground))"
                fontSize={10}
                tickFormatter={(value) => format(parseISO(value), 'MMM d')}
              />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={10}
                domain={[0, 100]}
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
                labelFormatter={(value) => format(parseISO(value as string), 'MMM d, yyyy')}
              />
              <Legend />
              {activePlatforms.map((platform) => (
                <Line
                  key={platform}
                  type="monotone"
                  dataKey={platform}
                  stroke={PLATFORM_COLORS[platform]}
                  strokeWidth={2}
                  dot={false}
                  name={platform.charAt(0).toUpperCase() + platform.slice(1)}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}
