'use client'

import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Zap, TrendingUp } from 'lucide-react'

export default function Hero3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = 400

    // Emoji particles for a meme vibe
    const EMOJIS = ['😂','🤣','😎','🤖','🦄','🔥','🎉','🥳','😜','👀','💥','🐸']
    const particles: Array<{
      x: number
      y: number
      vx: number
      vy: number
      size: number
      emoji: string
      alpha: number
    }> = []

    for (let i = 0; i < 90; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        size: Math.random() * 18 + 14,
        emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
        alpha: 0.25 + Math.random() * 0.35,
      })
    }

    ctx.textBaseline = 'middle'
    ctx.textAlign = 'center'

    function animate() {
      if (!ctx) return
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      particles.forEach((p) => {
        p.x += p.vx
        p.y += p.vy
        if (p.x < -40) p.x = canvas.width + 40
        if (p.x > canvas.width + 40) p.x = -40
        if (p.y < -40) p.y = canvas.height + 40
        if (p.y > canvas.height + 40) p.y = -40

        ctx.globalAlpha = p.alpha
        ctx.font = `${p.size}px Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif`
        ctx.fillText(p.emoji, p.x, p.y)
        ctx.globalAlpha = 1
      })

      requestAnimationFrame(animate)
    }

    animate()

    const handleResize = () => {
      canvas.width = window.innerWidth
      canvas.height = 400
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <section className="relative pt-24 pb-16 overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 opacity-20" />
      
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-4xl mx-auto"
        >
          {/* Removed emoji/icon; headline stands on its own */}

          <h1 className="text-5xl md:text-7xl font-bold mb-6 text-foreground">
            <span className="inline-block px-3 rounded-md bg-primary text-primary-foreground">Create Hilarious</span>
            <br />
            <span className="inline-block mt-3 px-3 rounded-md bg-secondary text-secondary-foreground">Memes with AI</span>
          </h1>

          <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Upload your product image or describe it, and watch AI transform it into viral memes.
            Share instantly across all social platforms!
          </p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex flex-wrap items-center justify-center gap-4 mb-12"
          >
            <div className="flex items-center space-x-2 bg-background/80 backdrop-blur-sm px-4 py-2 rounded-full border border-border">
              <Zap className="w-5 h-5 text-primary" />
              <span className="text-sm font-medium">AI-Powered</span>
            </div>
            <div className="flex items-center space-x-2 bg-background/80 backdrop-blur-sm px-4 py-2 rounded-full border border-border">
              <TrendingUp className="w-5 h-5 text-primary" />
              <span className="text-sm font-medium">Trending Templates</span>
            </div>
            <div className="flex items-center space-x-2 bg-background/80 backdrop-blur-sm px-4 py-2 rounded-full border border-border">
              <span className="text-lg">🌍</span>
              <span className="text-sm font-medium">Multi-Language</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 }}
            className="flex justify-center"
          >
            <a
              href="#meme-generator"
              className="inline-flex items-center px-8 py-4 bg-primary text-primary-foreground rounded-full font-semibold text-lg hover:bg-primary/90 transition-all hover:scale-105 shadow-lg hover:shadow-xl"
            >
              Start Creating Memes
            </a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
