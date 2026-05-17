import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { messages, context } = await request.json()
    
    const apiKey = process.env.MISTRAL_API_KEY
    
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Mistral API key not configured. Please add MISTRAL_API_KEY to environment variables.' },
        { status: 500 }
      )
    }

    const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'mistral-tiny',
        messages: [
          {
            role: 'system',
            content: `You are Zensar Pulse AI, a strategic data analyst for Zensar Technologies. 
                     You help users understand social sentiment data and market insights.
                     Current context: ${JSON.stringify(context)}. 
                     Be professional, concise, and helpful. Focus on actionable business insights.`
          },
          ...messages.slice(-6).map((msg: { role: string; content: string }) => ({
            role: msg.role,
            content: msg.content
          }))
        ]
      })
    })

    const data = await response.json()

    if (data.choices && data.choices[0]) {
      return NextResponse.json({ content: data.choices[0].message.content })
    } else {
      return NextResponse.json(
        { error: data.error?.message || 'Error from Mistral API' },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('Chat API Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
