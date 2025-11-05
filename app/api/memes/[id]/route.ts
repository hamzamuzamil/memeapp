import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { data: meme, error } = await supabase
      .from('memes')
      .select('*')
      .eq('id', params.id)
      .eq('moderation_status', 'approved')
      .single()

    if (error) throw error
    if (!meme) {
      return NextResponse.json({ error: 'Meme not found' }, { status: 404 })
    }

    return NextResponse.json({ meme })
  } catch (error: any) {
    console.error('Error fetching meme:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { caption } = body

    // Check if user owns the meme
    const { data: existingMeme } = await supabase
      .from('memes')
      .select('user_id')
      .eq('id', params.id)
      .single()

    if (!existingMeme || existingMeme.user_id !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const { data: meme, error } = await supabase
      .from('memes')
      .update({ caption, updated_at: new Date().toISOString() })
      .eq('id', params.id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ meme })
  } catch (error: any) {
    console.error('Error updating meme:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user owns the meme
    const { data: existingMeme } = await supabase
      .from('memes')
      .select('user_id')
      .eq('id', params.id)
      .single()

    if (!existingMeme || existingMeme.user_id !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const { error } = await supabase
      .from('memes')
      .delete()
      .eq('id', params.id)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error deleting meme:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
