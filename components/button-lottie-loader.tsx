'use client'

import Lottie from 'lottie-react'
import { useEffect, useState } from 'react'

// Preload animation data globally
let cachedAnimation: any = null
let loadingPromise: Promise<any> | null = null

const loadAnimation = () => {
  if (cachedAnimation) return Promise.resolve(cachedAnimation)
  if (loadingPromise) return loadingPromise

  loadingPromise = fetch('https://assets-v2.lottiefiles.com/a/32427bb4-1187-11ee-8310-973eaff27bd6/cVuOWSdNf6.json')
    .then((res) => res.json())
    .then((data) => {
      cachedAnimation = data
      return data
    })
    .catch(() => {
      // Fallback to funny loading animation
      return fetch('https://assets-v2.lottiefiles.com/a/e9655e4a-1184-11ee-8f3d-13b211adf3bc/4DY0YJOFT2.json')
        .then((res) => res.json())
        .then((data) => {
          cachedAnimation = data
          return data
        })
        .catch(() => null)
    })
    .finally(() => {
      loadingPromise = null
    })

  return loadingPromise
}

// Preload on module load
if (typeof window !== 'undefined') {
  loadAnimation()
}

export default function ButtonLottieLoader() {
  const [animationData, setAnimationData] = useState<any>(cachedAnimation)

  useEffect(() => {
    if (cachedAnimation) {
      setAnimationData(cachedAnimation)
    } else {
      loadAnimation().then(setAnimationData)
    }
  }, [])

  if (!animationData) {
    return (
      <span className="inline-flex items-center justify-center animate-spin">
        <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full" />
      </span>
    )
  }

  return (
    <span className="inline-flex items-center justify-center" style={{ width: 24, height: 24, flexShrink: 0 }}>
      <Lottie
        animationData={animationData}
        loop={true}
        style={{ width: 24, height: 24 }}
      />
    </span>
  )
}

