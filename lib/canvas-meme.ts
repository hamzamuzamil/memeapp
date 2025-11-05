export async function composeMemeImage(params: {
  baseImageUrl?: string
  overlayImage?: File | null
  caption?: string
}): Promise<string> {
  const { baseImageUrl, overlayImage, caption } = params

  const templateUrl = baseImageUrl || (await getRandomTemplateUrl())
  const templateImg = await loadImage(templateUrl)

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  canvas.width = templateImg.width
  canvas.height = templateImg.height

  ctx.drawImage(templateImg, 0, 0)

  if (overlayImage) {
    const overlayUrl = await fileToDataUrl(overlayImage)
    const overlayImg = await loadImage(overlayUrl)
    // Draw overlay as a sticker: bottom-right, contained, small enough to not hide template
    const maxW = canvas.width * 0.35
    const maxH = canvas.height * 0.35
    const scale = Math.min(maxW / overlayImg.width, maxH / overlayImg.height)
    const targetW = Math.max(1, overlayImg.width * scale)
    const targetH = Math.max(1, overlayImg.height * scale)
    const padding = Math.floor(canvas.width * 0.02)
    const x = canvas.width - targetW - padding
    const y = canvas.height - targetH - padding
    ctx.save()
    // Drop shadow for sticker
    ctx.shadowColor = 'rgba(0,0,0,0.45)'
    ctx.shadowBlur = Math.max(8, Math.floor(canvas.width * 0.008))
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = Math.max(6, Math.floor(canvas.height * 0.006))
    ctx.globalAlpha = 0.98
    ctx.drawImage(overlayImg, x, y, targetW, targetH)
    ctx.restore()
  }

  if (caption) {
    const padding = Math.floor(canvas.width * 0.02)
    const fontSize = Math.floor(canvas.width * 0.05)
    ctx.font = `bold ${fontSize}px Impact, Arial, sans-serif`
    ctx.fillStyle = 'white'
    ctx.strokeStyle = 'black'
    ctx.lineWidth = Math.max(4, Math.floor(fontSize * 0.12))
    ctx.textAlign = 'center'
    wrapAndDrawText(ctx, caption.toUpperCase(), canvas.width / 2, canvas.height - padding - fontSize, canvas.width - padding * 2, fontSize)
  }

  return canvas.toDataURL('image/jpeg', 0.92)
}

async function getRandomTemplateUrl(): Promise<string> {
  const res = await fetch('/api/external/imgflip/templates', { cache: 'no-store' })
  if (!res.ok) return '/placeholder-meme.jpg'
  const data = await res.json()
  const list = data?.templates || []
  if (!list.length) return '/placeholder-meme.jpg'
  const pick = list[Math.floor(Math.random() * list.length)]
  return pick.url
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function wrapAndDrawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(' ')
  let line = ''
  const lines: string[] = []
  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word
    const { width } = ctx.measureText(testLine)
    if (width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = testLine
    }
  }
  if (line) lines.push(line)
  let currentY = y - (lines.length - 1) * lineHeight
  for (const l of lines) {
    ctx.strokeText(l, x, currentY)
    ctx.fillText(l, x, currentY)
    currentY += lineHeight
  }
}


