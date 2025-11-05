'use client'

import Lottie from 'lottie-react'
import { useEffect, useState } from 'react'

interface LottieLoaderProps {
  className?: string
  size?: number
  inline?: boolean
}

export default function LottieLoader({ className = '', size = 80, inline = false }: LottieLoaderProps) {
  const [animationData, setAnimationData] = useState<any>(null)

  useEffect(() => {
    // Load Lottie animation from LottieFiles CDN
    fetch('https://assets-v2.lottiefiles.com/a/340829ba-9dcf-11ee-ae75-6f77a908c49d/85hJBSYTgR.json')
      .then((res) => res.json())
      .then((data) => setAnimationData(data))
      .catch((err) => console.error('Failed to load Lottie animation:', err))
  }, [])

  if (!animationData) {
    // Fallback to simple spinner while loading
    return (
      <div className={`flex items-center justify-center ${inline ? 'inline-flex' : ''} ${className}`}>
        <div
          className="border-4 border-primary border-t-transparent rounded-full animate-spin"
          style={{ width: size, height: size }}
        />
      </div>
    )
  }

  return (
    <div className={`flex items-center justify-center ${inline ? 'inline-flex' : ''} ${className}`}>
      <Lottie
        animationData={animationData}
        loop={true}
        style={{ width: size, height: size }}
      />
    </div>
  )
}

