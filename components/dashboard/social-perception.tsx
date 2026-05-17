'use client'

import { useState, useEffect, useCallback } from 'react'
import { BarChart3, TrendingUp, AlertCircle, ExternalLink } from 'lucide-react'
import { PlatformDetail } from './platform-detail'
import { useSupabase } from '@/components/supabase-provider'
import type { PlatformSummary, SocialPlatform } from '@/lib/types'

// Platform configurations for all 6 platforms
const PLATFORM_CONFIGS: Record<SocialPlatform, { label: string; icon: string; color: string; accent: string; topTheme: string }> = {
  twitter: { label: 'Twitter / X', icon: '𝕏', color: 'border-sky-500/20', accent: 'text-sky-400', topTheme: 'Market Sentiment' },
  linkedin: { label: 'LinkedIn', icon: 'in', color: 'border-blue-500/20', accent: 'text-blue-500', topTheme: 'Corporate Growth' },
  glassdoor: { label: 'Glassdoor', icon: 'G', color: 'border-emerald-500/20', accent: 'text-emerald-500', topTheme: 'Employee Voice' },
  reddit: { label: 'Reddit', icon: 'r/', color: 'border-orange-500/20', accent: 'text-orange-500', topTheme: 'Tech Discussion' },
  youtube: { label: 'YouTube', icon: '▶', color: 'border-red-500/20', accent: 'text-red-500', topTheme: 'Company Culture' },
  instagram: { label: 'Instagram', icon: '📷', color: 'border-pink-500/20', accent: 'text-pink-500', topTheme: 'Brand Image' },
}

// Mock data for demonstration (will be replaced with Supabase data)
const MOCK_SUMMARIES: PlatformSummary[] = [
  { id: 'twitter', label: 'Twitter / X', icon: '𝕏', postCount: 156, positivePercent: 45, neutralPercent: 35, negativePercent: 20, topTheme: 'Market Sentiment', color: 'border-sky-500/20', accent: 'text-sky-400' },
  { id: 'linkedin', label: 'LinkedIn', icon: 'in', postCount: 89, positivePercent: 62, neutralPercent: 28, negativePercent: 10, topTheme: 'Corporate Growth', color: 'border-blue-500/20', accent: 'text-blue-500' },
  { id: 'glassdoor', label: 'Glassdoor', icon: 'G', postCount: 234, positivePercent: 55, neutralPercent: 25, negativePercent: 20, topTheme: 'Employee Voice', color: 'border-emerald-500/20', accent: 'text-emerald-500' },
  { id: 'reddit', label: 'Reddit', icon: 'r/', postCount: 78, positivePercent: 52, neutralPercent: 30, negativePercent: 18, topTheme: 'Tech Discussion', color: 'border-orange-500/20', accent: 'text-orange-500' },
  { id: 'youtube', label: 'YouTube', icon: '▶', postCount: 45, positivePercent: 68, neutralPercent: 22, negativePercent: 10, topTheme: 'Company Culture', color: 'border-red-500/20', accent: 'text-red-500' },
  { id: 'instagram', label: 'Instagram', icon: '📷', postCount: 112, positivePercent: 72, neutralPercent: 20, negativePercent: 8, topTheme: 'Brand Image', color: 'border-pink-500/20', accent: 'text-pink-500' },
]

interface SocialPerceptionProps {
  isLive?: boolean
}

export function SocialPerception({ isLive = false }: SocialPerceptionProps) {
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformSummary | null>(null)
  const [summaries, setSummaries] = useState<PlatformSummary[]>(MOCK_SUMMARIES)
  const supabase = useSupabase()

  const fetchSummaries = useCallback(async () => {
    if (!supabase) return // Skip if Supabase is not configured
    
    try {
      const { data, error } = await supabase
        .from('sentiment_history')
        .select('*')
        .order('date', { ascending: false })
        .limit(6)

      if (error) throw error

      if (data && data.length > 0) {
        // Transform database data to PlatformSummary format
        const newSummaries = data.map((item) => {
          const config = PLATFORM_CONFIGS[item.platform as SocialPlatform]
          const total = item.total_posts || 1
          return {
            id: item.platform,
            label: config?.label || item.platform,
            icon: config?.icon || '?',
            postCount: total,
            positivePercent: Math.round((item.positive_count / total) * 100),
            neutralPercent: Math.round((item.neutral_count / total) * 100),
            negativePercent: Math.round((item.negative_count / total) * 100),
            topTheme: config?.topTheme || 'General',
            color: config?.color || 'border-slate-500/20',
            accent: config?.accent || 'text-slate-400',
          }
        })
        setSummaries(newSummaries)
      }
    } catch (error) {
      console.error('Error fetching summaries:', error)
    }
  }, [supabase])

  // Subscribe to real-time updates
  useEffect(() => {
    if (!isLive || !supabase) return // Skip if not live or Supabase not configured

    const channel = supabase
      .channel('sentiment-updates')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'sentiment_history' },
        () => {
          fetchSummaries()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [isLive, supabase, fetchSummaries])

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
            <BarChart3 className="text-primary" />
            SOCIAL PERCEPTION
          </h1>
          <p className="text-muted-foreground text-sm">Real-time brand sentiment across digital ecosystems</p>
        </div>

        <div className="flex items-center gap-3 bg-secondary border border-border p-2 rounded-lg">
          {isLive && (
            <div className="flex items-center gap-1.5 px-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full live-indicator" />
              <span className="text-[10px] font-bold text-emerald-500 uppercase">Live</span>
            </div>
          )}
          <div className="flex flex-col items-end px-2">
            <span className="text-[10px] text-muted-foreground uppercase font-bold">Aggregate Mood</span>
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
              <TrendingUp size={12} /> Mostly Positive
            </span>
          </div>
        </div>
      </div>

      {/* Grid of Platform Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {summaries.map((p) => (
          <div
            key={p.id}
            onClick={() => setSelectedPlatform(p)}
            className={`group relative bg-secondary border ${p.color} rounded-2xl p-5 hover:bg-card transition-all cursor-pointer overflow-hidden`}
          >
            {/* Background Accent Decor */}
            <div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <span className="text-8xl font-black">{p.icon}</span>
            </div>

            <div className="relative z-10 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl bg-background flex items-center justify-center border border-border text-xl font-black ${p.accent}`}>
                    {p.icon}
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground">{p.label}</h3>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-tighter">{p.postCount} Mentions</p>
                  </div>
                </div>
                <ExternalLink size={14} className="text-muted-foreground group-hover:text-foreground transition-colors" />
              </div>

              {/* Sentiment Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                  <span className="text-emerald-500">{p.positivePercent}% Pos</span>
                  <span className="text-muted-foreground">{p.neutralPercent}% Neu</span>
                  <span className="text-red-500">{p.negativePercent}% Neg</span>
                </div>
                <div className="h-1.5 w-full bg-background rounded-full flex overflow-hidden border border-border/50">
                  <div style={{ width: `${p.positivePercent}%` }} className="bg-emerald-500 h-full" />
                  <div style={{ width: `${p.neutralPercent}%` }} className="bg-muted-foreground h-full" />
                  <div style={{ width: `${p.negativePercent}%` }} className="bg-red-500 h-full" />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-border/50">
                <span className="text-[10px] text-muted-foreground font-bold uppercase">Primary Discourse</span>
                <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded bg-background border border-border ${p.accent}`}>
                  {p.topTheme}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Context Note */}
      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex gap-3 items-start">
        <AlertCircle className="text-primary shrink-0" size={18} />
        <p className="text-xs text-muted-foreground leading-relaxed">
          <strong>Note:</strong> Data includes Twitter, LinkedIn, Glassdoor, Reddit, YouTube, and Instagram. 
          Sentiments are calculated via keyword association engines. 
          {isLive && ' Real-time updates are enabled.'}
        </p>
      </div>

      {/* Slide-over Detail Panel */}
      {selectedPlatform && (
        <PlatformDetail
          platform={selectedPlatform}
          onClose={() => setSelectedPlatform(null)}
        />
      )}
    </div>
  )
}
