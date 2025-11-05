import { createClient } from '@supabase/supabase-js'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
export const SUPABASE_BUCKET = process.env.NEXT_PUBLIC_SUPABASE_BUCKET || 'memes'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export const createClientSupabase = () => {
  return createClientComponentClient()
}

// Database types
export interface Meme {
  id: string
  user_id: string
  image_url: string
  caption: string
  template_id?: string
  language: string
  region: string
  is_trending: boolean
  likes_count: number
  shares_count: number
  created_at: string
  updated_at: string
  moderation_status: 'approved' | 'pending' | 'rejected'
}

export interface UserProfile {
  id: string
  email: string
  username?: string
  avatar_url?: string
  preferred_language: string
  preferred_region: string
  created_at: string
}

export interface MemeHistory {
  id: string
  user_id: string
  meme_id: string
  created_at: string
  meme: Meme
}

export interface TrendingMeme {
  id: string
  meme_id: string
  region: string
  language: string
  score: number
  created_at: string
  meme: Meme
}
