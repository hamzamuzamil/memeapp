'use client'

import { useEffect, useState } from 'react'
import { createClientSupabase } from '@/lib/supabase'
import type { MemeHistory } from '@/lib/supabase'
import Navbar from '@/components/navbar'
import Footer from '@/components/footer'
import MemeCard from '@/components/meme-card'
import { Loader2 } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function HistoryPage() {
  const { user, loading: authLoading } = useAuth()
  const [history, setHistory] = useState<MemeHistory[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!authLoading && user) {
      fetchHistory()
    } else if (!authLoading && !user) {
      setLoading(false)
    }
  }, [user, authLoading])

  const fetchHistory = async () => {
    try {
      const supabase = createClientSupabase()
      const { data, error } = await supabase
        .from('meme_history')
        .select(`
          *,
          meme:memes(*)
        `)
        .order('created_at', { ascending: false })
        .limit(50)

      if (error) throw error
      setHistory(data || [])
    } catch (error) {
      console.error('Error fetching history:', error)
    } finally {
      setLoading(false)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <Navbar />
        <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-4">Sign in to view your history</h1>
            <p className="text-muted-foreground mb-6">View all your created memes in one place</p>
            <Link href="/auth">
              <Button>Sign In</Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <Navbar />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <h1 className="text-4xl font-bold mb-8 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          My Meme History
        </h1>

        {history.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg mb-4">No memes in your history yet</p>
            <Link href="/">
              <Button>Create Your First Meme</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {history.map((item) => (
              <MemeCard key={item.id} meme={item.meme} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
