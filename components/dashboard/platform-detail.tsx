'use client'

import { useState, useMemo, useEffect, useCallback } from 'react'
import { X, Heart, MessageCircle, Search, Loader2, TrendingUp, Users, MessageSquare, Briefcase } from 'lucide-react'
import { useSupabase } from '@/components/supabase-provider'
import type { PlatformSummary, SocialPost, SocialPlatform } from '@/lib/types'
import { analyzeSentiment, getTheme, generateMockPlatformData } from '@/lib/sentiment-engine'

// Theme and sentiment configs
const THEME_CONFIG = {
  Financial: { icon: <TrendingUp size={11} />, color: 'text-emerald-400', bg: 'bg-emerald-400/10 border-emerald-400/30' },
  Employee: { icon: <Users size={11} />, color: 'text-blue-400', bg: 'bg-blue-400/10 border-blue-400/30' },
  Talent: { icon: <MessageSquare size={11} />, color: 'text-purple-400', bg: 'bg-purple-400/10 border-purple-400/30' },
  Corporate: { icon: <Briefcase size={11} />, color: 'text-muted-foreground', bg: 'bg-muted/10 border-muted/30' },
}

const SENTIMENT_CONFIG = {
  positive: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  neutral: 'text-muted-foreground bg-muted/10 border-muted/20',
  negative: 'text-red-400 bg-red-400/10 border-red-400/20',
}

function PostCard({ post }: { post: SocialPost }) {
  const theme = getTheme(post.content)
  const themeConfig = THEME_CONFIG[theme as keyof typeof THEME_CONFIG] || THEME_CONFIG.Corporate
  const sentimentStyle = SENTIMENT_CONFIG[post.sentiment] || SENTIMENT_CONFIG.neutral

  return (
    <div className="bg-secondary border border-border rounded-xl p-4 space-y-3 hover:bg-card transition-colors group">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-bold text-foreground truncate">@{post.author || 'anonymous'}</p>
          <p className="text-[10px] text-muted-foreground truncate">{post.platform}</p>
        </div>
        <span className="text-[9px] text-muted-foreground shrink-0">
          {post.posted_at ? new Date(post.posted_at).toLocaleDateString() : 'Recent'}
        </span>
      </div>
      <p className="text-[12px] text-foreground/80 leading-relaxed italic">
        &quot;{post.content?.slice(0, 220) || 'No content'}{post.content?.length > 220 ? '...' : ''}&quot;
      </p>
      <div className="flex items-center gap-2 flex-wrap">
        <span className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[9px] font-black uppercase ${themeConfig.bg} ${themeConfig.color}`}>
          {themeConfig.icon} {theme}
        </span>
        <span className={`px-2 py-0.5 rounded-full border text-[9px] font-black uppercase ${sentimentStyle}`}>
          {post.sentiment}
        </span>
        <div className="ml-auto flex items-center gap-3 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1"><Heart size={10} /> {post.engagement_count || 0}</span>
        </div>
      </div>
    </div>
  )
}

const PAGE_SIZE = 15

interface PlatformDetailProps {
  platform: PlatformSummary
  onClose: () => void
}

export function PlatformDetail({ platform, onClose }: PlatformDetailProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [filterSentiment, setFilterSentiment] = useState<'All' | 'positive' | 'neutral' | 'negative'>('All')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [posts, setPosts] = useState<SocialPost[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = useSupabase()

  const fetchPosts = useCallback(async () => {
    setLoading(true)
    
    // If Supabase is not configured, use mock data
    if (!supabase) {
      const mockData = generateMockPlatformData(platform.id as SocialPlatform)
      setPosts(mockData)
      setLoading(false)
      return
    }
    
    try {
      const { data, error } = await supabase
        .from('social_posts')
        .select('*')
        .eq('platform', platform.id)
        .order('posted_at', { ascending: false })
        .limit(100)

      if (error) throw error

      if (data && data.length > 0) {
        setPosts(data)
      } else {
        // Use mock data if no database records
        const mockData = generateMockPlatformData(platform.id as SocialPlatform)
        setPosts(mockData)
      }
    } catch (error) {
      console.error('Error fetching posts:', error)
      // Fall back to mock data
      const mockData = generateMockPlatformData(platform.id as SocialPlatform)
      setPosts(mockData)
    } finally {
      setLoading(false)
    }
  }, [platform.id, supabase])

  // Fetch posts from Supabase or use mock data
  useEffect(() => {
    fetchPosts()
  }, [fetchPosts])

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesSearch =
        post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (post.author || '').toLowerCase().includes(searchQuery.toLowerCase())
      const matchesSentiment = filterSentiment === 'All' || post.sentiment === filterSentiment
      return matchesSearch && matchesSentiment
    })
  }, [posts, searchQuery, filterSentiment])

  const paginatedPosts = useMemo(() => {
    return filteredPosts.slice(0, visibleCount)
  }, [filteredPosts, visibleCount])

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-xl h-full bg-background border-l border-border shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 border-b border-border flex items-center justify-between bg-card">
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg bg-background border border-border flex items-center justify-center font-black ${platform.accent}`}>
              {platform.icon}
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground uppercase tracking-tight">{platform.label} Insights</h2>
              <p className="text-[10px] text-muted-foreground font-bold uppercase">{posts.length} Records Available</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-secondary rounded-lg text-muted-foreground transition-colors">
            <X size={18} />
          </button>
        </div>

        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
            <Loader2 className="text-primary animate-spin mb-4" size={32} />
            <p className="text-sm text-muted-foreground">Loading {platform.label} data...</p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col min-h-0">
            {/* Search & Filter */}
            <div className="px-6 py-4 bg-card/50 border-b border-border space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 text-muted-foreground" size={14} />
                <input
                  type="text"
                  placeholder={`Search ${platform.label}...`}
                  className="w-full bg-secondary border border-border rounded-lg py-2 pl-9 pr-4 text-xs text-foreground focus:outline-none focus:border-primary transition-all"
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setVisibleCount(PAGE_SIZE)
                  }}
                />
              </div>
              <div className="flex gap-2">
                {(['All', 'positive', 'neutral', 'negative'] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setFilterSentiment(s)
                      setVisibleCount(PAGE_SIZE)
                    }}
                    className={`px-3 py-1 rounded-full text-[10px] font-bold border transition-all capitalize ${
                      filterSentiment === s
                        ? 'bg-primary border-primary text-primary-foreground shadow-lg shadow-primary/20'
                        : 'bg-secondary border-border text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Feed with "Load More" */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 custom-scrollbar">
              <p className="text-[9px] text-muted-foreground uppercase font-black tracking-widest">
                Showing {Math.min(visibleCount, filteredPosts.length)} of {filteredPosts.length} results
              </p>

              {paginatedPosts.length > 0 ? (
                paginatedPosts.map((post) => <PostCard key={post.id} post={post} />)
              ) : (
                <div className="text-center py-8 text-muted-foreground">No posts match your filters</div>
              )}

              {visibleCount < filteredPosts.length && (
                <button
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="w-full py-3 bg-secondary border border-border rounded-xl text-[10px] font-black text-muted-foreground hover:text-foreground hover:bg-card transition-all uppercase tracking-widest"
                >
                  Load More Results (+{Math.min(PAGE_SIZE, filteredPosts.length - visibleCount)})
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
