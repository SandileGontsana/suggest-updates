import type { SocialPost, SentimentType, SocialPlatform } from './types'

// Keywords for sentiment analysis
const SENTIMENT_KEYWORDS = {
  positive: ['growth', 'profit', 'partnership', 'excellent', 'hiring', 'award', 'expand', 'success', 'innovation', 'leading', 'strong', 'best', 'great', 'amazing', 'top'],
  negative: ['layoff', 'loss', 'decline', 'outage', 'issue', 'complaint', 'bad', 'drop', 'poor', 'worst', 'fail', 'problem', 'concern', 'slow', 'delay']
}

const THEME_KEYWORDS = {
  Financial: ['profit', 'revenue', 'stock', 'market', 'earnings', 'investment', 'growth'],
  Talent: ['hiring', 'career', 'job', 'recruit', 'talent', 'team', 'employee'],
  Employee: ['culture', 'work-life', 'benefits', 'management', 'workplace', 'environment'],
  Corporate: ['partnership', 'strategy', 'announcement', 'launch', 'expansion']
}

export function analyzeSentiment(text: string): SentimentType {
  const lower = text.toLowerCase()
  let score = 0
  
  SENTIMENT_KEYWORDS.positive.forEach(word => {
    if (lower.includes(word)) score += 1
  })
  
  SENTIMENT_KEYWORDS.negative.forEach(word => {
    if (lower.includes(word)) score -= 1.5
  })
  
  if (score > 0) return 'positive'
  if (score < 0) return 'negative'
  return 'neutral'
}

export function calculateSentimentScore(text: string): number {
  const lower = text.toLowerCase()
  let score = 0.5 // neutral baseline
  
  SENTIMENT_KEYWORDS.positive.forEach(word => {
    if (lower.includes(word)) score += 0.1
  })
  
  SENTIMENT_KEYWORDS.negative.forEach(word => {
    if (lower.includes(word)) score -= 0.15
  })
  
  return Math.max(-1, Math.min(1, score))
}

export function getTheme(text: string): string {
  const lower = text.toLowerCase()
  
  for (const [theme, keywords] of Object.entries(THEME_KEYWORDS)) {
    if (keywords.some(k => lower.includes(k))) {
      return theme
    }
  }
  
  return 'Corporate'
}

export function calculateLiveSentiment(data: unknown[]): number {
  if (!data || data.length === 0) return 0

  let totalScore = 0

  data.forEach(item => {
    const record = item as Record<string, unknown>
    const text = ((record.text as string) || (record.content as string) || (record.reviewText as string) || '').toLowerCase()
    let itemScore = 70
    
    SENTIMENT_KEYWORDS.positive.forEach(word => { 
      if (text.includes(word)) itemScore += 5 
    })
    SENTIMENT_KEYWORDS.negative.forEach(word => { 
      if (text.includes(word)) itemScore -= 10 
    })
    
    totalScore += Math.max(0, Math.min(100, itemScore))
  })

  return Math.round(totalScore / data.length)
}

export function buildPlatformSummary(
  platform: SocialPlatform, 
  posts: SocialPost[]
): { positive: number; neutral: number; negative: number; total: number } {
  const counts = { positive: 0, neutral: 0, negative: 0 }
  
  posts.forEach(post => {
    counts[post.sentiment]++
  })
  
  const total = posts.length || 1
  
  return {
    positive: Math.round((counts.positive / total) * 100),
    neutral: Math.round((counts.neutral / total) * 100),
    negative: Math.round((counts.negative / total) * 100),
    total: posts.length
  }
}

// Mock data generator for all platforms
export function generateMockPlatformData(platform: SocialPlatform): SocialPost[] {
  const mockTemplates: Record<SocialPlatform, { texts: string[]; authors: string[] }> = {
    twitter: {
      texts: [
        'Zensar just announced a major cloud partnership - exciting growth ahead! #TechNews',
        'Had a terrible experience with Zensar support today. Issue still unresolved after 3 days.',
        'Zensar Q4 results looking strong - profit margins improving significantly',
        'Why is Zensar service so slow? Been waiting weeks for a response. Very poor customer service.',
        'Impressed by Zensar innovation in AI/ML space. Leading the industry!',
        'Zensar layoffs affecting morale - concerning news for the company',
        'Just got hired at Zensar! Great opportunity, excited to start',
        'Zensar stock drop today is worrying investors. Market decline continues.',
        'Amazing presentation by Zensar team at tech conference - best in class',
        'Disappointed with Zensar project delivery. Multiple delays and issues.',
      ],
      authors: ['@tech_insider', '@frustrated_client', '@market_watch', '@unhappy_user', '@ai_enthusiast', '@industry_news', '@new_hire_2026', '@stock_trader', '@conference_goer', '@project_manager']
    },
    linkedin: {
      texts: [
        'Proud to announce Zensar has been recognized as a top employer! Great company culture.',
        'Zensar management decisions have been questionable lately. Concerns about direction.',
        'Excited to share Zensar record revenue quarter - excellent financial performance!',
        'Unfortunately had to leave Zensar due to poor work-life balance. Management issues.',
        'Zensar digital transformation success story - helping clients achieve growth',
        'Hearing complaints about Zensar project delays from multiple sources. Quality concerns.',
        'Zensar leadership team showing strong vision for innovation and expansion',
        'Disappointed with Zensar hiring freeze - bad timing for job seekers',
        'Celebrating 10 years at Zensar - incredible career growth journey!',
        'Zensar losing key talent to competitors - retention problem is concerning',
      ],
      authors: ['HR Director', 'Former Employee', 'CFO Office', 'Ex-Manager', 'Digital Lead', 'Client Partner', 'CEO', 'Recruiter', 'Senior Developer', 'Industry Analyst']
    },
    glassdoor: {
      texts: [
        'Great benefits and excellent team culture at Zensar. Highly recommend!',
        'Poor management and bad communication. Work environment is stressful.',
        'Zensar offers amazing career growth opportunities and mentorship programs',
        'Overworked and underpaid. Work-life balance is terrible here.',
        'Best decision joining Zensar - supportive colleagues and great projects',
        'Toxic workplace culture. Management doesnt listen to employee concerns.',
        'Competitive salary and good learning opportunities at Zensar',
        'High turnover rate and constant layoffs create uncertainty and stress',
        'Innovation-driven company with excellent training programs',
        'Bureaucratic processes slow everything down. Poor decision making.',
      ],
      authors: ['Software Engineer', 'Former Analyst', 'Senior Consultant', 'Anonymous Employee', 'Tech Lead', 'Ex-Developer', 'Project Manager', 'Current Employee', 'Data Scientist', 'Business Analyst']
    },
    reddit: {
      texts: [
        'Just interviewed with Zensar - excellent company culture and modern tech stack!',
        'Zensar service has been declining lately. Support is really bad now.',
        'Working at Zensar for 2 years now, great work-life balance',
        'Anyone else having issues with Zensar? Response times are terrible.',
        'Zensar partnership with AWS looks promising for growth',
        'My experience with Zensar has been mostly negative. Lots of problems.',
        'Heard good things about Zensar hiring for cloud architects',
        'Zensar project I worked on was a complete failure. Poor management.',
        'Zensar innovation team is doing amazing work in AI',
        'Company seems to be in decline - layoffs and budget cuts everywhere',
      ],
      authors: ['tech_professional', 'unhappy_client', 'cloud_dev_2024', 'frustrated_user', 'industry_watcher', 'anonymous_user', 'career_seeker', 'ex_contractor', 'ai_researcher', 'insider_info']
    },
    youtube: {
      texts: [
        'Great video showcasing Zensar digital transformation projects',
        'Exposed: Zensar employee complaints about poor working conditions',
        'Zensar CEO interview - very insightful leadership vision',
        'Why Zensar is losing customers - analysis of service decline',
        'Zensar cloud migration case study - impressive results',
        'Former Zensar employees share bad experiences and concerns',
        'Company culture at Zensar looks fantastic - office tour',
        'Zensar stock analysis - why investors are worried about drop',
        'Zensar annual report breakdown - strong financials',
        'The problem with Zensar support - customer complaints compilation',
      ],
      authors: ['TechReviewsDaily', 'WorkplaceExposed', 'BusinessInsider', 'TechCritique', 'CloudExperts', 'EmployeeStories', 'CareerGuidance', 'StockAnalysis', 'FinanceAnalyst', 'CustomerVoice']
    },
    instagram: {
      texts: [
        'Amazing office vibes at Zensar! #TechLife #Innovation',
        'Another long night at Zensar... work-life balance? Never heard of it #Overworked',
        'Team building event at Zensar - great culture!',
        'Missing the old Zensar days. Company has changed for the worst #Disappointed',
        'Proud to be part of Zensar digital innovation team',
        'Saying goodbye to Zensar after bad management experiences #MovingOn',
        'Zensar hackathon 2026 - incredible talent showcase',
        'Stress levels through the roof at Zensar lately #BurnOut',
        'Work anniversary at Zensar - 5 years of growth!',
        'When your Zensar project fails again... #Frustration',
      ],
      authors: ['zensar_employee', 'burnt_out_dev', 'tech_influencer', 'former_zensar', 'hr_zensar', 'ex_manager', 'dev_life', 'stressed_worker', 'career_journey', 'project_fails']
    }
  }

  const template = mockTemplates[platform]
  if (!template.texts.length) return []

  return template.texts.map((text, index) => ({
    id: `${platform}-mock-${index}`,
    platform,
    author: template.authors[index],
    content: text,
    sentiment: analyzeSentiment(text),
    sentiment_score: calculateSentimentScore(text),
    engagement_count: Math.floor(Math.random() * 500) + 50,
    posted_at: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
    collected_at: new Date().toISOString()
  }))
}
