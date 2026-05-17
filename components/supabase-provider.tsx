'use client'

import { createContext, useContext, useMemo, ReactNode } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'

interface SupabaseContextType {
  supabase: SupabaseClient | null
  isConfigured: boolean
}

const SupabaseContext = createContext<SupabaseContextType>({ 
  supabase: null, 
  isConfigured: false 
})

interface SupabaseProviderProps {
  children: ReactNode
}

export function SupabaseProvider({ children }: SupabaseProviderProps) {
  const value = useMemo(() => {
    // Check if Supabase environment variables are configured
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    
    if (!url || !key) {
      // Return null client when not configured - app will use mock data
      return { supabase: null, isConfigured: false }
    }
    
    // Only import and create client when configured
    const { createClient } = require('@/lib/supabase/client')
    return { supabase: createClient(), isConfigured: true }
  }, [])

  return (
    <SupabaseContext.Provider value={value}>
      {children}
    </SupabaseContext.Provider>
  )
}

export function useSupabase(): SupabaseClient | null {
  const context = useContext(SupabaseContext)
  return context.supabase
}

export function useSupabaseConfigured(): boolean {
  const context = useContext(SupabaseContext)
  return context.isConfigured
}

export { SupabaseContext }
