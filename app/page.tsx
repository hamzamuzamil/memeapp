import Hero3D from '@/components/hero-3d'
import MemeGenerator from '@/components/meme-generator'
import TrendingMemes from '@/components/trending-memes'
import Navbar from '@/components/navbar'
import Footer from '@/components/footer'

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <Hero3D />
      <MemeGenerator />
      <TrendingMemes />
      <Footer />
    </main>
  )
}
