import { NextRequest, NextResponse } from 'next/server'
import { generateImage } from 'z-ai-web-dev-sdk'

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const { brandName, industry, style, colorScheme, additionalInfo } = data

    // Build prompt for logo generation
    const styleDescriptions: Record<string, string> = {
      minimal: 'minimalist, clean lines, simple shapes, modern typography',
      modern: 'contemporary design, sleek, professional, trendy',
      vintage: 'vintage style, retro aesthetic, classic typography, aged look',
      playful: 'playful, fun, colorful, whimsical, cartoon-like elements',
      professional: 'professional, corporate, elegant, trustworthy, business',
      creative: 'creative, artistic, unique, experimental, abstract elements'
    }

    const colorDescriptions: Record<string, string> = {
      mono: 'monochromatic color scheme, black and white or single color',
      warm: 'warm color palette, orange, red, yellow tones',
      cool: 'cool color palette, blue, green, purple tones',
      vibrant: 'vibrant colors, bright and saturated, eye-catching',
      earth: 'earth tones, natural colors, brown, green, beige'
    }

    const prompt = `Professional logo design for a brand called "${brandName}"` +
      (industry ? ` in the ${industry} industry` : '') +
      `. Style: ${styleDescriptions[style] || 'modern'}` +
      `. Color scheme: ${colorDescriptions[colorScheme] || 'mono'}` +
      (additionalInfo ? `. Additional requirements: ${additionalInfo}` : '') +
      `. High quality, clean vector-style design, suitable for branding, transparent background if possible. Only show the logo design, no text description or watermark.`

    // Generate image using AI
    const result = await generateImage({
      prompt,
      width: 1024,
      height: 1024
    })

    if (result && result.image) {
      return NextResponse.json({ image: result.image })
    } else {
      throw new Error('Failed to generate image')
    }
  } catch (error) {
    console.error('Logo generation error:', error)
    return NextResponse.json(
      { error: 'Ошибка при генерации логотипа' },
      { status: 500 }
    )
  }
}
