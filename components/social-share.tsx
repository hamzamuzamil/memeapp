'use client'

import {
  FacebookShareButton,
  TwitterShareButton,
  WhatsappShareButton,
  LinkedinShareButton,
  PinterestShareButton,
  FacebookIcon,
  TwitterIcon,
  WhatsappIcon,
  LinkedinIcon,
  PinterestIcon,
} from 'react-share'
import { Download, Link as LinkIcon, Copy, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import toast from 'react-hot-toast'

interface SocialShareProps {
  meme: {
    imageUrl: string
    caption: string
    id?: string
  }
}

export default function SocialShare({ meme }: SocialShareProps) {
  const [copied, setCopied] = useState(false)
  const shareUrl = meme.id
    ? `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/meme/${meme.id}`
    : meme.imageUrl

  const handleDownload = async () => {
    try {
      const response = await fetch(meme.imageUrl)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `meme-${Date.now()}.jpg`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      toast.success('Image downloaded!')
    } catch (error) {
      console.error('Error downloading image:', error)
      toast.error('Failed to download image')
    }
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      toast.success('Link copied to clipboard!')
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Error copying link:', error)
      toast.error('Failed to copy link')
    }
  }

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <h3 className="text-lg font-semibold mb-4">Share Your Meme</h3>
      
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <FacebookShareButton url={shareUrl} quote={meme.caption}>
          <div className="flex items-center gap-2 px-4 py-2 bg-[#1877F2] text-white rounded-lg hover:bg-[#1877F2]/90 transition-colors">
            <FacebookIcon size={24} round />
            <span className="text-sm font-medium">Facebook</span>
          </div>
        </FacebookShareButton>

        <TwitterShareButton url={shareUrl} title={meme.caption}>
          <div className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-lg hover:bg-black/90 transition-colors">
            <TwitterIcon size={24} round />
            <span className="text-sm font-medium">Twitter/X</span>
          </div>
        </TwitterShareButton>

        <WhatsappShareButton url={shareUrl} title={meme.caption}>
          <div className="flex items-center gap-2 px-4 py-2 bg-[#25D366] text-white rounded-lg hover:bg-[#25D366]/90 transition-colors">
            <WhatsappIcon size={24} round />
            <span className="text-sm font-medium">WhatsApp</span>
          </div>
        </WhatsappShareButton>

        <LinkedinShareButton url={shareUrl} title={meme.caption}>
          <div className="flex items-center gap-2 px-4 py-2 bg-[#0077B5] text-white rounded-lg hover:bg-[#0077B5]/90 transition-colors">
            <LinkedinIcon size={24} round />
            <span className="text-sm font-medium">LinkedIn</span>
          </div>
        </LinkedinShareButton>

        <PinterestShareButton url={shareUrl} media={meme.imageUrl} description={meme.caption}>
          <div className="flex items-center gap-2 px-4 py-2 bg-[#BD081C] text-white rounded-lg hover:bg-[#BD081C]/90 transition-colors">
            <PinterestIcon size={24} round />
            <span className="text-sm font-medium">Pinterest</span>
          </div>
        </PinterestShareButton>
      </div>

      <div className="flex items-center gap-3">
        <Button onClick={handleDownload} variant="outline" className="flex items-center gap-2">
          <Download className="w-4 h-4" />
          Download
        </Button>
        <Button onClick={handleCopyLink} variant="outline" className="flex items-center gap-2">
          {copied ? (
            <>
              <Check className="w-4 h-4" />
              Copied!
            </>
          ) : (
            <>
              <LinkIcon className="w-4 h-4" />
              Copy Link
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
