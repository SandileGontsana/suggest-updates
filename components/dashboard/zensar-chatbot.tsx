'use client'

import { useState } from 'react'
import { MessageCircle, Send, X, Loader2, Sparkles } from 'lucide-react'
import type { DashboardContext } from '@/lib/types'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

interface ZensarChatBotProps {
  contextData: DashboardContext
}

const QUICK_ACTIONS = [
  { label: "Today's sentiment", query: "What's the overall sentiment for Zensar today?" },
  { label: "Compare platforms", query: "Compare sentiment across Twitter vs LinkedIn vs Glassdoor" },
  { label: "Trending topics", query: "What are the main topics being discussed about Zensar?" },
  { label: "Recent news", query: "Summarize the latest news about Zensar" },
]

export function ZensarChatBot({ contextData }: ZensarChatBotProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<ChatMessage[]>([])
  const [loading, setLoading] = useState(false)

  const handleChat = async (message?: string) => {
    const chatMessage = message || input
    if (!chatMessage.trim() || loading) return

    const userMsg: ChatMessage = { role: 'user', content: chatMessage }
    const newHistory = [...history, userMsg]

    setHistory(newHistory)
    setInput('')
    setLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newHistory,
          context: contextData.summary
        })
      })

      const data = await response.json()

      if (data.content) {
        setHistory([...newHistory, { role: 'assistant', content: data.content }])
      } else {
        setHistory([...newHistory, { role: 'assistant', content: data.error || 'Error processing request' }])
      }
    } catch (error) {
      console.error('Chat Error:', error)
      setHistory([...newHistory, { role: 'assistant', content: 'Connection error. Please try again.' }])
    } finally {
      setLoading(false)
    }
  }

  const handleQuickAction = (query: string) => {
    handleChat(query)
  }

  return (
    <div className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-[200]">
      {isOpen ? (
        <div className="bg-card border border-border w-[calc(100vw-2rem)] md:w-[380px] h-[500px] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-4">
          {/* Header */}
          <div className="p-4 bg-primary text-primary-foreground flex justify-between items-center shadow-md">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              <span className="text-sm font-bold tracking-tight">Zensar Pulse AI</span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="hover:bg-primary-foreground/20 p-1 rounded-full transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-secondary custom-scrollbar">
            {history.length === 0 && (
              <div className="space-y-4">
                <div className="text-center pt-4">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-3">
                    <Sparkles className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-1">Zensar Pulse AI</h3>
                  <p className="text-muted-foreground text-xs">Ask about sentiment, news, or insights</p>
                </div>
                
                {/* Quick Actions */}
                <div className="space-y-2">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold px-1">Quick Actions</p>
                  <div className="grid grid-cols-2 gap-2">
                    {QUICK_ACTIONS.map((action, i) => (
                      <button
                        key={i}
                        onClick={() => handleQuickAction(action.query)}
                        className="text-left p-3 bg-card border border-border rounded-xl text-xs text-foreground hover:border-primary/50 hover:bg-card/80 transition-all"
                      >
                        {action.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
            {history.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] p-3 rounded-2xl text-[13px] leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-primary text-primary-foreground rounded-tr-none'
                      : 'bg-card text-foreground rounded-tl-none border border-border'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-card p-3 rounded-2xl rounded-tl-none border border-border">
                  <Loader2 size={16} className="animate-spin text-primary" />
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-border bg-card">
            <div className="flex gap-2">
              <input
                className="flex-1 bg-secondary border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
                placeholder="Ask about the dashboard..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleChat()}
              />
              <button
                onClick={() => handleChat()}
                disabled={loading || !input.trim()}
                className="p-2.5 bg-primary rounded-xl text-primary-foreground hover:bg-primary/80 disabled:opacity-50 transition-all"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 md:w-16 md:h-16 bg-primary rounded-full flex items-center justify-center text-primary-foreground shadow-2xl hover:scale-110 active:scale-95 transition-all group"
        >
          <MessageCircle size={24} className="md:w-7 md:h-7 group-hover:rotate-12 transition-transform" />
        </button>
      )}
    </div>
  )
}
