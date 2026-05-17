import { NextResponse } from 'next/server'

const FALLBACK_HEADLINES = [
  'Zensar Technologies announces new cloud partnership',
  'Digital transformation accelerates in enterprise sector',
  'IT services companies see strong demand for AI solutions',
  'Zensar expands global delivery capabilities',
  'Technology sector shows strong Q4 performance',
]

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const region = searchParams.get('region') || 'Global'

  try {
    const query = region === 'Global' ? 'Zensar Technologies' : `Zensar Technologies ${region}`
    const apiKey = process.env.NEWS_API_KEY

    if (!apiKey) {
      // Return fallback data if no API key is configured
      return NextResponse.json({ 
        articles: FALLBACK_HEADLINES.map((title, i) => ({ 
          title, 
          id: i,
          source: 'Fallback',
          publishedAt: new Date().toISOString()
        })),
        source: 'fallback'
      })
    }

    const newsApiUrl = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&sortBy=publishedAt&language=en&apiKey=${apiKey}`
    
    const response = await fetch(newsApiUrl, {
      next: { revalidate: 300 } // Cache for 5 minutes
    })

    if (!response.ok) {
      throw new Error(`News API returned ${response.status}`)
    }

    const data = await response.json()

    if (data.articles && data.articles.length > 0) {
      return NextResponse.json({
        articles: data.articles.slice(0, 5).map((a: { title: string; source?: { name?: string }; publishedAt?: string }, i: number) => ({
          title: a.title,
          id: i,
          source: a.source?.name || 'Unknown',
          publishedAt: a.publishedAt
        })),
        source: 'newsapi'
      })
    }

    // Return fallback if no articles found
    return NextResponse.json({ 
      articles: FALLBACK_HEADLINES.map((title, i) => ({ 
        title, 
        id: i,
        source: 'Fallback',
        publishedAt: new Date().toISOString()
      })),
      source: 'fallback'
    })

  } catch (error) {
    console.error('News API error:', error)
    return NextResponse.json({ 
      articles: FALLBACK_HEADLINES.map((title, i) => ({ 
        title, 
        id: i,
        source: 'Fallback',
        publishedAt: new Date().toISOString()
      })),
      source: 'fallback',
      error: 'Failed to fetch news'
    })
  }
}
