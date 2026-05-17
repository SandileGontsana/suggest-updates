export type SocialPlatform = 'twitter' | 'linkedin' | 'glassdoor' | 'reddit' | 'youtube' | 'instagram'

export type SentimentType = 'positive' | 'negative' | 'neutral'

export interface SocialPost {
  id: string
  platform: SocialPlatform
  post_id?: string
  author?: string
  content: string
  sentiment: SentimentType
  sentiment_score?: number
  engagement_count: number
  url?: string
  posted_at?: string
  collected_at?: string
  metadata?: Record<string, unknown>
  created_at?: string
}

export interface SentimentHistory {
  id: string
  platform: SocialPlatform
  date: string
  positive_count: number
  negative_count: number
  neutral_count: number
  total_posts: number
  avg_sentiment_score?: number
  engagement_total: number
  created_at?: string
}

export interface Opportunity {
  id: string
  title: string
  description?: string
  source_platform?: SocialPlatform
  source_post_id?: string
  opportunity_type?: string
  confidence_score?: number
  status: string
  metadata?: Record<string, unknown>
  created_at?: string
  updated_at?: string
}

export interface Competitor {
  id: string
  name: string
  ticker_symbol?: string
  description?: string
  logo_url?: string
  created_at?: string
}

export interface CompetitorSentiment {
  id: string
  competitor_id: string
  date: string
  sentiment_score?: number
  mention_count: number
  created_at?: string
}

export interface PlatformSummary {
  id: string
  label: string
  icon: string
  postCount: number
  positivePercent: number
  neutralPercent: number
  negativePercent: number
  topTheme: string
  color: string
  accent: string
}

export interface DashboardContext {
  summary: {
    score: number
    status: string
    latestNews: string[]
    currentRegion: string
    employeeInsight: string
    linkedinInsight: string
  }
}

export type Region = 'Global' | 'India' | 'USA' | 'UK' | 'South Africa'

export const REGIONS: Region[] = ['Global', 'India', 'USA', 'UK', 'South Africa']

// API Response Types
export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface ChatApiResponse {
  content?: string
  error?: string
}

export interface NewsArticle {
  title: string
  id: number
  source: string
  publishedAt: string
}

export interface NewsApiResponse {
  articles: NewsArticle[]
  source: 'newsapi' | 'fallback'
  error?: string
}
