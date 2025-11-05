import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/components/theme-provider'
import { AuthProvider } from '@/hooks/use-auth'
import { Toaster } from 'react-hot-toast'
import SplashLoader from '@/components/splash-loader'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'MemeGen - AI-Powered Meme Generator',
  description: 'Create hilarious memes with AI. Upload images or describe your product, and get instantly generated memes with multi-language support.',
  keywords: ['meme generator', 'AI memes', 'funny memes', 'meme maker'],
  authors: [{ name: 'MemeGen Team' }],
  openGraph: {
    title: 'MemeGen - AI-Powered Meme Generator',
    description: 'Create hilarious memes with AI. Upload images or describe your product, and get instantly generated memes.',
    type: 'website',
    locale: 'en_US',
    siteName: 'MemeGen',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MemeGen - AI-Powered Meme Generator',
    description: 'Create hilarious memes with AI.',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <AuthProvider>
            <SplashLoader />
            {children}
            <Toaster position="top-right" />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
