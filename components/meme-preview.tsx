'use client'

import { useState } from 'react'
import { Edit2, Save, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import toast from 'react-hot-toast'
import { createClientSupabase } from '@/lib/supabase'

interface MemePreviewProps {
  meme: {
    imageUrl: string
    caption: string
    id?: string
  }
  onUpdate?: () => void
}

export default function MemePreview({ meme, onUpdate }: MemePreviewProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editedCaption, setEditedCaption] = useState(meme.caption)

  const handleSave = async () => {
    if (!meme.id) {
      toast.error('Cannot save: Meme not saved to database')
      return
    }

    try {
      const supabase = createClientSupabase()
      const { error } = await supabase
        .from('memes')
        .update({ caption: editedCaption })
        .eq('id', meme.id)

      if (error) throw error

      toast.success('Caption updated!')
      setIsEditing(false)
      onUpdate?.()
    } catch (error: any) {
      console.error('Error updating caption:', error)
      toast.error('Failed to update caption')
    }
  }

  return (
    <div className="bg-card border border-border rounded-lg p-6 shadow-lg">
      <div className="relative mb-4">
        <img
          src={meme.imageUrl}
          alt="Generated Meme"
          className="w-full rounded-lg"
        />
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 rounded-b-lg">
          {isEditing ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={editedCaption}
                onChange={(e) => setEditedCaption(e.target.value)}
                className="flex-1 px-3 py-2 rounded bg-background/90 text-white placeholder:text-white/60"
                placeholder="Enter meme caption"
              />
              <Button
                size="sm"
                onClick={handleSave}
                className="bg-primary hover:bg-primary/90"
              >
                <Save className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setIsEditing(false)
                  setEditedCaption(meme.caption)
                }}
                className="bg-background/90"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <p className="text-white font-bold text-lg">{meme.caption}</p>
              {meme.id && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setIsEditing(true)}
                  className="text-white hover:bg-white/20"
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
