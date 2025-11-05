import { NextRequest, NextResponse } from 'next/server'
import { memeGenerationService } from '@/lib/ai-meme'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { imageUrl, text, language = 'en', region = 'global' } = body

    if (!imageUrl && !text) {
      return NextResponse.json(
        { error: 'Either imageUrl or text is required' },
        { status: 400 }
      )
    }

    let result
    if (imageUrl) {
      result = await memeGenerationService.generateMemeFromImage(imageUrl, language, region)
    } else {
      result = await memeGenerationService.generateMemeFromText(text, language, region)
    }

    // Moderate content
    const moderation = await memeGenerationService.moderateContent(result.caption)
    if (!moderation.safe) {
      return NextResponse.json(
        { error: 'Generated content does not meet moderation standards' },
        { status: 400 }
      )
    }

    return NextResponse.json(result)
  } catch (error: any) {
    console.error('Error generating meme:', error)
    return NextResponse.json({ error: error.message || 'Failed to generate meme' }, { status: 500 })
  }
}
