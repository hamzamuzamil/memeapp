'use client'

import { useState } from 'react'
import { Heart, Share2, Flag, MoreVertical } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createClientSupabase } from '@/lib/supabase'
import type { Meme } from '@/lib/supabase'
import { formatRelativeTime } from '@/lib/utils'
import toast from 'react-hot-toast'
import Link from 'next/link'
import SocialShare from './social-share'

interface MemeCardProps {
  meme: Meme
}

export default function MemeCard({ meme }: MemeCardProps) {
  const [liked, setLiked] = useState(false)
  const [likesCount, setLikesCount] = useState(meme.likes_count)
  const [showShare, setShowShare] = useState(false)
  const [showReport, setShowReport] = useState(false)

  const handleLike = async () => {
    try {
      const supabase = createClientSupabase()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        toast.error('Please sign in to like memes')
        return
      }

      const newLiked = !liked
      setLiked(newLiked)
      setLikesCount(newLiked ? likesCount + 1 : likesCount - 1)

      // Update likes count in database
      await supabase
        .from('memes')
        .update({ likes_count: newLiked ? likesCount + 1 : likesCount - 1 })
        .eq('id', meme.id)
    } catch (error) {
      console.error('Error liking meme:', error)
      toast.error('Failed to like meme')
      setLiked(!liked)
      setLikesCount(liked ? likesCount + 1 : likesCount - 1)
    }
  }

  const handleReport = async (reason: string) => {
    try {
      const supabase = createClientSupabase()
      const { data: { user } } = await supabase.auth.getUser()

      await supabase.from('meme_reports').insert({
        meme_id: meme.id,
        user_id: user?.id || null,
        reason,
        status: 'pending',
      })

      toast.success('Report submitted. Thank you for keeping the community safe!')
      setShowReport(false)
    } catch (error) {
      console.error('Error reporting meme:', error)
      toast.error('Failed to submit report')
    }
  }

  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden hover:shadow-lg transition-all hover:-translate-y-1">
      <Link href={
        meme.user_id?.toString().startsWith('external')
          ? `/meme/${meme.id}?img=${encodeURIComponent(meme.image_url)}&caption=${encodeURIComponent(meme.caption)}`
          : `/meme/${meme.id}`
      }>
        <div className="relative aspect-square overflow-hidden bg-secondary">
          <img
            src={meme.image_url}
            alt={meme.caption}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300 will-change-transform"
          />
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
            <p className="text-white font-semibold text-sm line-clamp-2">{meme.caption}</p>
          </div>
        </div>
      </Link>

      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>{formatRelativeTime(meme.created_at)}</span>
            <span>•</span>
            <span>{meme.region}</span>
          </div>
          <div className="relative">
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                setShowReport(!showReport)
              }}
              className="h-8 w-8 p-0"
            >
              <MoreVertical className="w-4 h-4" />
            </Button>
            {showReport && (
              <div className="absolute right-0 top-10 bg-card border border-border rounded-lg shadow-lg p-2 z-10 min-w-[200px]">
                <button
                  onClick={() => handleReport('Inappropriate content')}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-secondary rounded"
                >
                  Inappropriate content
                </button>
                <button
                  onClick={() => handleReport('Spam')}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-secondary rounded"
                >
                  Spam
                </button>
                <button
                  onClick={() => handleReport('Copyright violation')}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-secondary rounded"
                >
                  Copyright violation
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation()
              handleLike()
            }}
            className={`flex items-center gap-2 ${liked ? 'text-primary' : ''}`}
          >
            <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
            <span>{likesCount}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation()
              setShowShare(!showShare)
            }}
            className="flex items-center gap-2"
          >
            <Share2 className="w-4 h-4" />
            <span>Share</span>
          </Button>
        </div>

        {showShare && (
          <div className="mt-4 pt-4 border-t border-border">
            <SocialShare
              meme={{
                imageUrl: meme.image_url,
                caption: meme.caption,
                id: meme.id,
              }}
            />
          </div>
        )}
      </div>
    </div>
  )
}
