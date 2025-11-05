'use client'

import { useEffect, useState } from 'react'
import Lottie from 'lottie-react'

export default function SplashLoader() {
  const [animationData, setAnimationData] = useState<any>(null)
  const [show, setShow] = useState(true)

  useEffect(() => {
    // Load funny meme loading animation (Salad Cat - funny and meme-related)
    fetch('https://assets-v2.lottiefiles.com/a/d4fd1248-1168-11ee-a3f0-8faa2407282b/fj33ChPzAW.json')
      .then((res) => res.json())
      .then((data) => setAnimationData(data))
      .catch((err) => {
        console.error('Failed to load splash animation:', err)
        // Fallback to funny loading animation
        fetch('https://assets-v2.lottiefiles.com/a/e9655e4a-1184-11ee-8f3d-13b211adf3bc/4DY0YJOFT2.json')
          .then((res) => res.json())
          .then((data) => setAnimationData(data))
          .catch(() => setAnimationData(null))
      })
  }, [])

  useEffect(() => {
    // Hide splash after page loads
    const timer = setTimeout(() => {
      setShow(false)
    }, 2000) // Show for at least 2 seconds

    if (document.readyState === 'complete') {
      setTimeout(() => setShow(false), 2500)
    } else {
      window.addEventListener('load', () => {
        setTimeout(() => setShow(false), 2500)
      })
    }

    return () => clearTimeout(timer)
  }, [])

  if (!show) return null

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-background transition-opacity duration-500"
      style={{ opacity: show ? 1 : 0 }}
    >
      <div className="flex flex-col items-center gap-4">
        {animationData ? (
          <Lottie
            animationData={animationData}
            loop={true}
            style={{ width: 300, height: 300 }}
          />
        ) : (
          <div className="w-[300px] h-[300px] flex items-center justify-center">
            <div className="border-8 border-primary border-t-transparent rounded-full animate-spin w-32 h-32" />
          </div>
        )}
        <div className="text-2xl font-bold text-foreground">MemeGen</div>
      </div>
    </div>
  )
}

