import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const key = process.env.HUMOR_API_KEY
    if (!key) {
      return NextResponse.json({ memes: [] }, { status: 200 })
    }

    const url = new URL(request.url)
    const count = Math.min(1000, Math.max(1, parseInt(url.searchParams.get('count') || '100', 10)))
    const baseOffset = Math.max(0, parseInt(url.searchParams.get('offset') || '0', 10))
    const pageSize = 50
    const pages = Math.ceil(count / pageSize)
    const results: any[] = []

    for (let i = 0; i < pages; i++) {
      // Humor API supports number param; use offset if available, otherwise repeat to fill
      const res = await fetch(`https://api.humorapi.com/memes?api-key=${encodeURIComponent(key)}&number=${pageSize}&offset=${baseOffset + i * pageSize}`, { cache: 'no-store' })
      if (!res.ok) continue
      const json = await res.json()
      const batch = (json?.memes || json?.results || []).map((m: any) => ({
        id: String(m.id || m.url || Math.random()),
        url: m.url || m.image || m.link,
        caption: m.title || m.text || 'Meme',
      }))
      results.push(...batch)
      if (results.length >= count) break
    }
    return NextResponse.json({ memes: results.slice(0, count) })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Humor API error' }, { status: 500 })
  }
}


