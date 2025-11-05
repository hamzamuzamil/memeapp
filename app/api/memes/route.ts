import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { memeGenerationService } from '@/lib/ai-meme'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const region = searchParams.get('region') || 'global'
    const language = searchParams.get('language') || 'en'
    const trending = searchParams.get('trending') === 'true'
    const limit = parseInt(searchParams.get('limit') || '20')
    const cursor = searchParams.get('cursor') // ISO created_at; returns items strictly older than this

    let query = supabase
      .from('memes')
      .select('*')
      .eq('moderation_status', 'approved')

    if (region !== 'global') {
      query = query.eq('region', region)
    }

    if (language) {
      query = query.eq('language', language)
    }

    if (trending) {
      query = query.eq('is_trending', true)
    }

    if (cursor) {
      query = query.lt('created_at', cursor)
    }

    const { data, error } = await query
      .order('created_at', { ascending: false })
      .limit(limit + 1)

    if (error) throw error
    const hasMore = (data?.length || 0) > limit
    const items = hasMore ? (data || []).slice(0, limit) : (data || [])
    const nextCursor = hasMore ? items[items.length - 1]?.created_at : null

    return NextResponse.json({ memes: items, nextCursor })
  } catch (error: any) {
    console.error('Error fetching memes:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    // In a real app, you'd verify the JWT token from the Authorization header
    // For now, we'll rely on Supabase RLS policies for security
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { image_url, caption, template_id, language, region } = body

    if (!image_url || !caption) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Moderate content
    const moderation = await memeGenerationService.moderateContent(caption)
    if (!moderation.safe) {
      return NextResponse.json(
        { error: 'Content does not meet moderation standards' },
        { status: 400 }
      )
    }

    const { data: meme, error } = await supabase
      .from('memes')
      .insert({
        user_id: user.id,
        image_url,
        caption,
        template_id,
        language: language || 'en',
        region: region || 'global',
        moderation_status: 'pending',
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ meme })
  } catch (error: any) {
    console.error('Error creating meme:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
