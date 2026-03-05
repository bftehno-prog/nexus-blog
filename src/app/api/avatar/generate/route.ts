import { NextRequest, NextResponse } from 'next/server'

// AI Avatar Generation using z-ai-web-dev-sdk
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { description, style, mood } = body

    if (!description) {
      return NextResponse.json({ error: 'Description is required' }, { status: 400 })
    }

    // Build prompt based on style and mood
    const stylePrompts: Record<string, string> = {
      anime: 'anime style, vibrant colors, big expressive eyes, cel shading, manga inspired',
      realistic: 'photorealistic portrait, highly detailed, professional photography, natural lighting',
      cartoon: 'cartoon style, vibrant colors, exaggerated features, playful, animated series look',
      pixel: 'pixel art style, 16-bit retro game aesthetic, limited color palette, nostalgic',
      cyberpunk: 'cyberpunk style, neon colors, futuristic, glowing elements, tech aesthetic, dark background',
      minimal: 'minimalist style, clean lines, simple shapes, limited colors, modern design'
    }

    const moodPrompts: Record<string, string> = {
      happy: 'smiling, joyful expression, bright atmosphere',
      serious: 'serious expression, professional look, focused',
      mysterious: 'mysterious expression, enigmatic look, shadows',
      confident: 'confident expression, strong pose, determined',
      friendly: 'friendly expression, warm smile, approachable'
    }

    const stylePrompt = stylePrompts[style] || stylePrompts.realistic
    const moodPrompt = moodPrompts[mood] || moodPrompts.friendly

    const fullPrompt = `Portrait avatar of ${description}. ${stylePrompt}. ${moodPrompt}. Square format, centered composition, high quality, detailed face, artistic avatar for profile picture. No text, no watermark, no signature.`

    // Use the AI SDK to generate image
    const { generateImage } = await import('z-ai-web-dev-sdk')
    
    const result = await generateImage({
      prompt: fullPrompt,
      width: 512,
      height: 512,
      negative_prompt: 'text, watermark, signature, blurry, low quality, distorted, deformed, ugly, bad anatomy',
      num_inference_steps: 30,
      guidance_scale: 7.5,
    })

    if (result && result.image) {
      return NextResponse.json({ 
        image: result.image,
        prompt: fullPrompt 
      })
    }

    // Fallback: generate a placeholder avatar
    const placeholderSvg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
        <defs>
          <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#1a1a2e"/>
            <stop offset="100%" style="stop-color:#16213e"/>
          </linearGradient>
        </defs>
        <rect width="512" height="512" fill="url(#bg)"/>
        <circle cx="256" cy="180" r="100" fill="#f97316" opacity="0.8"/>
        <ellipse cx="256" cy="400" rx="140" ry="100" fill="#f97316" opacity="0.6"/>
        <text x="256" y="530" font-family="Arial" font-size="14" fill="#666" text-anchor="middle">AI Avatar Placeholder</text>
      </svg>
    `
    
    const base64Placeholder = Buffer.from(placeholderSvg).toString('base64')
    
    return NextResponse.json({ 
      image: base64Placeholder,
      prompt: fullPrompt,
      note: 'Generated placeholder - AI service unavailable'
    })

  } catch (error) {
    console.error('Avatar generation error:', error)
    
    // Generate a deterministic avatar based on description hash
    const { description } = await request.json().catch(() => ({ description: 'avatar' }))
    const hash = description.split('').reduce((a, b) => ((a << 5) - a + b.charCodeAt(0)) | 0, 0)
    const hue = Math.abs(hash % 360)
    
    const fallbackSvg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
        <rect width="512" height="512" fill="hsl(${hue}, 70%, 20%)"/>
        <circle cx="256" cy="200" r="120" fill="hsl(${hue}, 60%, 50%)"/>
        <ellipse cx="256" cy="420" rx="160" ry="120" fill="hsl(${hue}, 60%, 50%)"/>
        <circle cx="210" cy="180" r="15" fill="white"/>
        <circle cx="302" cy="180" r="15" fill="white"/>
        <circle cx="210" cy="180" r="8" fill="#1a1a2e"/>
        <circle cx="302" cy="180" r="8" fill="#1a1a2e"/>
        <path d="M 220 240 Q 256 280 292 240" stroke="white" stroke-width="8" fill="none" stroke-linecap="round"/>
      </svg>
    `
    
    const base64Fallback = Buffer.from(fallbackSvg).toString('base64')
    
    return NextResponse.json({ 
      image: base64Fallback,
      note: 'Generated fallback avatar'
    })
  }
}
