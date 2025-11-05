'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, Globe, Clock } from 'lucide-react'
import { createClientSupabase } from '@/lib/supabase'
import type { Meme } from '@/lib/supabase'
import { languages, regions, formatRelativeTime } from '@/lib/utils'
import MemeCard from './meme-card'
import LottieLoader from './lottie-loader'

export default function TrendingMemes() {
  const [trendingMemes, setTrendingMemes] = useState<Meme[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRegion, setSelectedRegion] = useState('global')
  const [selectedLanguage, setSelectedLanguage] = useState('en')

  useEffect(() => {
    fetchTrendingMemes()
  }, [selectedRegion, selectedLanguage])

  const fetchTrendingMemes = async () => {
    try {
      setLoading(true)
      const supabase = createClientSupabase()

      // 1) Try API-based trending (from trending_memes table)
      const apiRes = await fetch(
        `/api/trending?region=${encodeURIComponent(selectedRegion)}&language=${encodeURIComponent(selectedLanguage)}&limit=36`,
        { cache: 'no-store' }
      )
      if (apiRes.ok) {
        const json = await apiRes.json()
        const mapped = (json.trending || [])
          .map((t: any) => t.meme)
          .filter(Boolean)
          .slice(0, 36)
        if (mapped.length > 0) {
          setTrendingMemes(mapped)
          return
        }
      }

      // 2) Fallback to most-liked approved memes for the selected region/language
      const { data: likedFallback, error: likedErr } = await supabase
        .from('memes')
        .select('*')
        .eq('moderation_status', 'approved')
        .eq('region', selectedRegion)
        .eq('language', selectedLanguage)
        .order('likes_count', { ascending: false })
        .limit(36)
      if (likedErr) throw likedErr
      if (likedFallback && likedFallback.length > 0) {
        setTrendingMemes(likedFallback)
        return
      }

      // 3) Final fallback: global most recent approved memes
      const { data: recentGlobal, error: recentErr } = await supabase
        .from('memes')
        .select('*')
        .eq('moderation_status', 'approved')
        .order('created_at', { ascending: false })
        .limit(36)
      if (recentErr) throw recentErr
      if (recentGlobal && recentGlobal.length > 0) {
        setTrendingMemes(recentGlobal)
        return
      }

      // 4) External fallback: Imgflip templates
      const [imgflipRes, humorRes] = await Promise.all([
        fetch('/api/external/imgflip/templates', { cache: 'no-store' }),
        fetch('/api/external/humor/memes?count=600', { cache: 'no-store' }),
      ])
      let filled = false
      if (imgflipRes.ok) {
        const { templates } = await imgflipRes.json()
        if (Array.isArray(templates) && templates.length > 0) {
          // Map templates to minimal Meme-like objects for display only
          const shuffled = templates.sort(() => Math.random() - 0.5)
          const mapped = shuffled.slice(0, 36).map((t: any) => ({
            id: t.id,
            user_id: 'external',
            image_url: t.url,
            caption: `${t.name} (${selectedRegion.toUpperCase()} · ${selectedLanguage})`,
            template_id: t.id,
            language: selectedLanguage,
            region: selectedRegion,
            is_trending: true,
            likes_count: 0,
            shares_count: 0,
            moderation_status: 'approved',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }))
          setTrendingMemes(mapped)
          filled = mapped.length > 0
          // continue to merge with Humor API below
        }
      }

      if (humorRes.ok) {
        const { memes } = await humorRes.json()
        if (Array.isArray(memes) && memes.length > 0) {
          const mapped = memes.slice(0, 24).map((m: any) => ({
            id: m.id,
            user_id: 'external-humor',
            image_url: m.url,
            caption: m.caption,
            template_id: m.id,
            language: selectedLanguage,
            region: selectedRegion,
            is_trending: true,
            likes_count: 0,
            shares_count: 0,
            moderation_status: 'approved',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }))
          setTrendingMemes(prev => (prev.length ? [...prev, ...mapped].slice(0, 36) : mapped))
          return
        }
      }

      if (!filled) setTrendingMemes([])
    } catch (error) {
      console.error('Error fetching trending memes:', error)
      setTrendingMemes([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="py-16 bg-gradient-to-b from-secondary/20 to-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <TrendingUp className="w-8 h-8 text-primary" />
            <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Trending Memes
            </h2>
          </div>
          <p className="text-muted-foreground text-lg">
            Check out what's hot in your region
          </p>
        </motion.div>

        {/* Filters */}
        <div className="flex flex-wrap justify-center gap-4 mb-8">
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

        {/* Memes Grid */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <LottieLoader size={120} />
          </div>
        ) : trendingMemes.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg">
              No trending memes found. Be the first to create one!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {trendingMemes.map((meme, index) => (
              <motion.div
                key={meme.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <MemeCard meme={meme} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
