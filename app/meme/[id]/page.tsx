'use client'

import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import { createClientSupabase } from '@/lib/supabase'
import type { Meme } from '@/lib/supabase'
import MemePreview from '@/components/meme-preview'
import SocialShare from '@/components/social-share'
import Navbar from '@/components/navbar'
import Footer from '@/components/footer'
import LottieLoader from '@/components/lottie-loader'

export default function MemePage() {
  const params = useParams()
  const search = useSearchParams()
  const [meme, setMeme] = useState<Meme | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMeme()
  }, [params.id])

  const fetchMeme = async () => {
    try {
      const supabase = createClientSupabase()
      const { data, error } = await supabase
        .from('memes')
        .select('*')
        .eq('id', params.id)
        .eq('moderation_status', 'approved')
        .single()

      if (error) {
        // Fallback to external meme data via query params
        const img = search.get('img')
        const caption = search.get('caption')
        if (img) {
          setMeme({
            id: String(params.id),
            user_id: 'external',
            image_url: img,
            caption: caption || 'Meme',
            template_id: undefined,
            language: 'en',
            region: 'global',
            is_trending: false,
            likes_count: 0,
            shares_count: 0,
            moderation_status: 'approved',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          } as Meme)
          return
        } else {
          throw error
        }
      } else {
        setMeme(data as Meme)
      }
    } catch (error) {
      console.error('Error fetching meme:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LottieLoader size={120} />
      </div>
    )
  }

  if (!meme) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Meme not found</h1>
          <p className="text-muted-foreground">This meme may have been removed or doesn't exist.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="max-w-2xl mx-auto">
          <MemePreview
            meme={{
              imageUrl: meme.image_url,
              caption: meme.caption,
              id: meme.id,
            }}
          />
          <div className="mt-6">
            <SocialShare
              meme={{
                imageUrl: meme.image_url,
                caption: meme.caption,
                id: meme.id,
              }}
            />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
