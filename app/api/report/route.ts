import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const { data: { user } } = await supabase.auth.getUser()

    const body = await request.json()
    const { meme_id, reason } = body

    if (!meme_id || !reason) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const { data: report, error } = await supabase
      .from('meme_reports')
      .insert({
        meme_id,
        user_id: user?.id || null,
        reason,
        status: 'pending',
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ report })
  } catch (error: any) {
    console.error('Error creating report:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
