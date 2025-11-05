import { Metadata } from 'next'

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  // In production, fetch the meme data here
  return {
    title: 'Meme - MemeGen',
    description: 'View this hilarious meme on MemeGen',
    openGraph: {
      title: 'Meme - MemeGen',
      description: 'View this hilarious meme on MemeGen',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Meme - MemeGen',
      description: 'View this hilarious meme on MemeGen',
    },
  }
}
