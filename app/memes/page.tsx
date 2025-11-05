'use client'

import { useEffect, useRef, useState } from 'react'
import { createClientSupabase } from '@/lib/supabase'
import type { Meme } from '@/lib/supabase'
import Navbar from '@/components/navbar'
import Footer from '@/components/footer'
import MemeCard from '@/components/meme-card'
import { Globe } from 'lucide-react'
import LottieLoader from '@/components/lottie-loader'
import { languages, regions } from '@/lib/utils'

export default function MemesPage() {
  const [memes, setMemes] = useState<Meme[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(true)
  const sentinelRef = useRef<HTMLDivElement | null>(null)
  const [externalMode, setExternalMode] = useState(false)
  const [externalOffset, setExternalOffset] = useState(0)
  const [externalTotal, setExternalTotal] = useState(0)
  const [selectedRegion, setSelectedRegion] = useState('global')
  const [selectedLanguage, setSelectedLanguage] = useState('en')

  useEffect(() => {
    // Reset on filter change
    setMemes([])
    setNextCursor(null)
    setHasMore(true)
    setExternalMode(false)
    setExternalOffset(0)
    setExternalTotal(0)
    fetchMemes(true)
  }, [selectedRegion, selectedLanguage])

  const fetchMemes = async (initial = false) => {
    try {
      if (initial) setLoading(true)
      else setLoadingMore(true)

      const params = new URLSearchParams()
      if (selectedRegion) params.set('region', selectedRegion)
      if (selectedLanguage) params.set('language', selectedLanguage)
      params.set('limit', '24')
      if (nextCursor) params.set('cursor', nextCursor)

      const res = await fetch(`/api/memes?${params.toString()}`, { cache: 'no-store' })
      if (!res.ok) throw new Error('Failed to load memes')
      const json = await res.json()
      const newItems: Meme[] = json.memes || []
      const newCursor: string | null = json.nextCursor || null

      if (initial && newItems.length === 0) {
        // Fallback to external sources (imgflip + humor) so users still see memes
        const [imgflipRes, humorRes] = await Promise.all([
          fetch('/api/external/imgflip/templates', { cache: 'no-store' }),
          fetch(`/api/external/humor/memes?count=200&offset=${externalOffset}`, { cache: 'no-store' }),
        ])

        let filled: Meme[] = []
        if (imgflipRes.ok) {
          const { templates } = await imgflipRes.json()
          if (Array.isArray(templates)) {
            const shuffled = templates.sort(() => Math.random() - 0.5)
            const mapped = shuffled.slice(0, 60).map((t: any) => ({
              id: String(t.id),
              user_id: 'external',
              image_url: t.url,
              caption: `${t.name} (${selectedRegion.toUpperCase()} · ${selectedLanguage})`,
              template_id: String(t.id),
              language: selectedLanguage,
              region: selectedRegion,
              is_trending: false,
              likes_count: 0,
              shares_count: 0,
              moderation_status: 'approved',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            })) as Meme[]
            filled = mapped
          }
        }

        if (humorRes.ok) {
          const { memes } = await humorRes.json()
          if (Array.isArray(memes) && memes.length > 0) {
            const mapped = memes.slice(0, 60).map((m: any) => ({
              id: String(m.id),
              user_id: 'external-humor',
              image_url: m.url,
              caption: m.caption,
              template_id: String(m.id),
              language: selectedLanguage,
              region: selectedRegion,
              is_trending: false,
              likes_count: 0,
              shares_count: 0,
              moderation_status: 'approved',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            })) as Meme[]
            filled = filled.length ? [...filled, ...mapped] : mapped
          }
        }

        if (filled.length) {
          setMemes(filled)
          setNextCursor(null)
          setExternalMode(true)
          setExternalOffset(prev => prev + 200)
          setExternalTotal(filled.length)
          setHasMore(true)
          return
        }
      }

      // If already in external mode, fetch more external memes
      if (!initial && externalMode) {
        const resExt = await fetch(`/api/external/humor/memes?count=200&offset=${externalOffset}`, { cache: 'no-store' })
        if (resExt.ok) {
          const { memes } = await resExt.json()
          const mapped: Meme[] = (Array.isArray(memes) ? memes : []).map((m: any) => ({
            id: String(m.id),
            user_id: 'external-humor',
            image_url: m.url,
            caption: m.caption,
            template_id: String(m.id),
            language: selectedLanguage,
            region: selectedRegion,
            is_trending: false,
            likes_count: 0,
            shares_count: 0,
            moderation_status: 'approved',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }))
          setMemes(prev => [...prev, ...mapped])
          const newTotal = externalTotal + mapped.length
          setExternalTotal(newTotal)
          setExternalOffset(prev => prev + 200)
          setHasMore(newTotal < 1200)
          return
        }
      }

      setMemes(prev => (initial ? newItems : [...prev, ...newItems]))
      setNextCursor(newCursor)
      setHasMore(Boolean(newCursor))
    } catch (error) {
      console.error('Error fetching memes:', error)
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }

  // Infinite scroll observer
  useEffect(() => {
    if (!sentinelRef.current) return
    if (!hasMore || loading) return

    const el = sentinelRef.current
    const observer = new IntersectionObserver((entries) => {
      const first = entries[0]
      if (first.isIntersecting && hasMore && !loadingMore) {
        fetchMemes(false)
      }
    }, { rootMargin: '200px' })

    observer.observe(el)
    return () => observer.unobserve(el)
  }, [sentinelRef.current, hasMore, loading, loadingMore, nextCursor])

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <h1 className="text-4xl font-bold mb-8 text-foreground">
          Browse Memes
        </h1>

        <div className="flex flex-wrap gap-4 mb-8">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-muted-foreground" />
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="px-4 py-2 rounded-lg border border-input bg-background"
            >
              {regions.map((region) => (
                <option key={region.code} value={region.code}>
                  {region.flag} {region.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-muted-foreground" />
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="px-4 py-2 rounded-lg border border-input bg-background"
            >
              {languages.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.flag} {lang.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <LottieLoader size={120} />
          </div>
        ) : memes.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg">No memes found. Be the first to create one!</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {memes.map((meme) => (
                <MemeCard key={meme.id} meme={meme} />
              ))}
            </div>
            <div ref={sentinelRef} className="h-12 flex items-center justify-center mt-8">
              {loadingMore && <LottieLoader size={60} />}
              {!hasMore && <span className="text-sm text-muted-foreground">You reached the end 🎉</span>}
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  )
}

