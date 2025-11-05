import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const res = await fetch('https://api.imgflip.com/get_memes', {
      // Avoid caching in dev so we can see changes instantly
      cache: 'no-store',
    })
    const json = await res.json()
    if (!json?.success) {
      return NextResponse.json({ templates: [] }, { status: 200 })
    }
    const templates = (json.data?.memes || []).map((m: any) => ({
      id: String(m.id),
      name: m.name as string,
      url: m.url as string,
      width: m.width as number,
      height: m.height as number,
      boxCount: m.box_count as number,
    }))
    return NextResponse.json({ templates })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Imgflip error' }, { status: 500 })
  }
}


