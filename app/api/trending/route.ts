import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const region = searchParams.get('region') || 'global'
    const language = searchParams.get('language') || 'en'
    const limit = parseInt(searchParams.get('limit') || '10')

    const { data: trending, error } = await supabase
      .from('trending_memes')
      .select(`
        *,
        meme:memes(*)
      `)
      .eq('region', region)
      .eq('language', language)
      .order('score', { ascending: false })
      .limit(limit)

    // If the table is missing (e.g., dev project without migrations), just return empty list
    if (error) {
      if ((error as any)?.code === 'PGRST205' || /not find the table/i.test((error as any)?.message || '')) {
        return NextResponse.json({ trending: [] })
      }
      throw error
    }

    return NextResponse.json({ trending: trending || [] })
  } catch (error: any) {
    console.error('Error fetching trending memes:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
