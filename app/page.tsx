'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { MessageSquare, Globe, BarChart3 } from 'lucide-react'
import {
  NavBar,
  StatCard,
  CompetitorComparison,
  StockChart,
  ZensarAIInsight,
  OpportunityCards,
  NewsFeed,
  ZensarChatBot,
  SocialPerception,
  HistoricalTrends,
  ExportReport,
  StatCardSkeleton,
  StockChartSkeleton,
  NewsFeedSkeleton,
  SocialPerceptionSkeleton,
  OpportunityCardsSkeleton,
} from '@/components/dashboard'
import { SectionErrorBoundary } from '@/components/error-boundary'
import type { Region, DashboardContext } from '@/lib/types'

// Regional fallback opportunities
const getRegionalFallbacks = (region: string) => {
  const fallbacks: Record<string, Array<{ company: string; industry: string; need: string; urgency: string }>> = {
    'South Africa': [
      { company: 'Standard Bank', industry: 'Banking', need: 'Modernizing CIB infrastructure for cloud-native apps', urgency: 'High' },
      { company: 'Discovery', industry: 'Insurance', need: 'Scaling shared-value AI models for global markets', urgency: 'Medium' },
      { company: 'Sasol', industry: 'Energy', need: 'Digital twin implementation for plant efficiency', urgency: 'High' },
    ],
    India: [
      { company: 'Reliance Retail', industry: 'Retail', need: 'Omnichannel inventory optimization using GenAI', urgency: 'High' },
      { company: 'HDFC Bank', industry: 'Finance', need: 'Legacy core banking transformation to microservices', urgency: 'High' },
      { company: 'Tata Digital', industry: 'Technology', need: 'Super app platform scaling and integration', urgency: 'Medium' },
    ],
    USA: [
      { company: 'Major Healthcare', industry: 'Healthcare', need: 'HIPAA-compliant cloud migration', urgency: 'High' },
      { company: 'FinTech Startup', industry: 'Finance', need: 'Real-time fraud detection AI implementation', urgency: 'High' },
      { company: 'Retail Chain', industry: 'Retail', need: 'Supply chain digitization post-pandemic', urgency: 'Medium' },
    ],
    UK: [
      { company: 'Lloyd Bank', industry: 'Banking', need: 'Open banking API modernization', urgency: 'High' },
      { company: 'NHS Trust', industry: 'Healthcare', need: 'Patient data interoperability solutions', urgency: 'High' },
      { company: 'Retail Group', industry: 'Retail', need: 'Omnichannel customer experience platform', urgency: 'Medium' },
    ],
    Global: [
      { company: 'Meridian Health', industry: 'Healthcare', need: 'Migrating legacy EHR systems to cloud', urgency: 'High' },
      { company: 'Atlas Logistics', industry: 'Logistics', need: 'End-to-end supply chain digitization', urgency: 'Medium' },
      { company: 'Global Retail Co', industry: 'Retail', need: 'AI-powered demand forecasting', urgency: 'High' },
    ],
  }
  return fallbacks[region] || fallbacks['Global']
}

const generateOpportunities = (newsHeadlines: string[], currentRegion: string) => {
  const opportunities: Array<{ company: string; industry: string; need: string; urgency: string }> = []

  newsHeadlines.forEach((headline) => {
    const text = headline.toLowerCase()
    if (text.includes('cloud') || text.includes('digital') || text.includes('partnership') || text.includes('ai')) {
      opportunities.push({
        company: headline.split(' ')[0],
        industry: 'Technology Sector',
        need: `Signal: ${headline.slice(0, 50)}...`,
        urgency: 'High',
      })
    }
  })

  return opportunities.length > 0 ? opportunities.slice(0, 3) : getRegionalFallbacks(currentRegion)
}

export default function DashboardPage() {
  const [region, setRegion] = useState<Region>('Global')
  const [headlines, setHeadlines] = useState<string[]>([])
  const [isLive, setIsLive] = useState(true)
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)

  // Calculate overall sentiment (mock for now, would come from Supabase)
  const totalSentiment = 76

  const activeOpportunities = useMemo(() => generateOpportunities(headlines, region), [region, headlines])

  const botContext: DashboardContext = {
    summary: {
      score: totalSentiment,
      status: totalSentiment > 70 ? 'Healthy' : 'Needs Review',
      latestNews: headlines.slice(0, 3),
      currentRegion: region,
      employeeInsight: "Glassdoor data shows high marks for work-life balance and 'Top Employer' status in South Africa.",
      linkedinInsight: 'Zensar SA is aggressively hiring for AI and Cloud roles (Azure, GenAI).',
    },
  }

  // Platform data for alerts
  const platformAlertData = useMemo(() => [
    { name: 'Twitter / X', negative: 20, positive: 45 },
    { name: 'LinkedIn', negative: 10, positive: 62 },
    { name: 'Glassdoor', negative: 20, positive: 55 },
    { name: 'Reddit', negative: 18, positive: 52 },
    { name: 'YouTube', negative: 10, positive: 68 },
    { name: 'Instagram', negative: 8, positive: 72 },
  ], [])

  // Export data for reports
  const exportData = useMemo(
    () => ({
      sentiment: totalSentiment,
      platforms: [
        { name: 'Twitter / X', positive: 45, neutral: 35, negative: 20, posts: 156 },
        { name: 'LinkedIn', positive: 62, neutral: 28, negative: 10, posts: 89 },
        { name: 'Glassdoor', positive: 55, neutral: 25, negative: 20, posts: 234 },
        { name: 'Reddit', positive: 52, neutral: 30, negative: 18, posts: 78 },
        { name: 'YouTube', positive: 68, neutral: 22, negative: 10, posts: 45 },
        { name: 'Instagram', positive: 72, neutral: 20, negative: 8, posts: 112 },
      ],
      headlines,
      region,
    }),
    [headlines, region, totalSentiment]
  )

  // Fetch news function
  const fetchNews = useCallback(async (showLoading = false) => {
    if (showLoading) setIsRefreshing(true)
    try {
      const response = await fetch(`/api/news?region=${encodeURIComponent(region)}`)
      const data = await response.json()

      if (data.articles) {
        setHeadlines(data.articles.map((a: { title: string }) => a.title))
      }
    } catch (error) {
      console.error('Error fetching news:', error)
      setHeadlines([
        'Zensar Technologies announces new cloud partnership',
        'Digital transformation accelerates in enterprise sector',
        'IT services companies see strong demand for AI solutions',
      ])
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }, [region])

  // Manual refresh handler
  const handleRefresh = useCallback(() => {
    fetchNews(true)
  }, [fetchNews])

  // Initial and region-based fetch
  useEffect(() => {
    setIsLoading(true)
    fetchNews()
  }, [fetchNews])

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <NavBar 
        region={region} 
        onRegionChange={setRegion} 
        isLive={isLive}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
        platformData={platformAlertData}
      />

      <main className="flex-1 p-4 md:p-6 flex flex-col gap-6 max-w-7xl mx-auto w-full">
        {/* Top Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {isLoading ? (
            <>
              <StatCardSkeleton />
              <StatCardSkeleton />
              <StatCardSkeleton />
              <StatCardSkeleton />
            </>
          ) : (
            <>
              <div className="bg-card border border-border rounded-xl p-4 md:p-5">
                <span className="text-xs text-muted-foreground">NSE: ZENSARTECH</span>
                <div className="text-2xl md:text-3xl font-bold text-foreground">Rs.525.60</div>
                <div className="text-emerald-400 text-sm">+0.00%</div>
              </div>
              <StatCard icon={MessageSquare} label="Overall Sentiment" value={`${totalSentiment}%`} change="+5pts" />
              <StatCard icon={Globe} label="Glassdoor Rating" value="3.7/5" change="Top Employer" />
              <StatCard icon={BarChart3} label="Mentions" value="1,247" change="+12%" />
            </>
          )}
        </div>

        {/* Stock Chart & Competitor Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <SectionErrorBoundary sectionName="Stock Chart">
              {isLoading ? <StockChartSkeleton /> : <StockChart />}
            </SectionErrorBoundary>
          </div>
          <div className="lg:col-span-1">
            <SectionErrorBoundary sectionName="Competitor Comparison">
              <CompetitorComparison region={region} />
            </SectionErrorBoundary>
          </div>
        </div>

        {/* Social Perception */}
        <SectionErrorBoundary sectionName="Social Perception">
          {isLoading ? <SocialPerceptionSkeleton /> : <SocialPerception isLive={isLive} />}
        </SectionErrorBoundary>

        {/* Historical Trends */}
        <SectionErrorBoundary sectionName="Historical Trends">
          <HistoricalTrends />
        </SectionErrorBoundary>

        {/* News Feed */}
        <SectionErrorBoundary sectionName="News Feed">
          {isLoading ? <NewsFeedSkeleton /> : <NewsFeed headlines={headlines} />}
        </SectionErrorBoundary>

        {/* AI Insight & Opportunities */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SectionErrorBoundary sectionName="AI Insights">
            <ZensarAIInsight headlines={headlines} />
          </SectionErrorBoundary>
          <SectionErrorBoundary sectionName="Export Report">
            <ExportReport dashboardData={exportData} />
          </SectionErrorBoundary>
        </div>

        {/* Opportunity Cards */}
        <SectionErrorBoundary sectionName="Opportunities">
          {isLoading ? <OpportunityCardsSkeleton /> : <OpportunityCards region={region} opportunities={activeOpportunities} />}
        </SectionErrorBoundary>
      </main>

      {/* Floating Chatbot */}
      <ZensarChatBot contextData={botContext} />
    </div>
  )
}
