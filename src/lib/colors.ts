// Color extraction utilities

export interface ExtractedColor {
  hex: string
  rgb: { r: number; g: number; b: number }
  hsl: { h: number; s: number; l: number }
  count: number
  source: string // where it was found (hex, rgb, hsl, etc.)
}

// Regex patterns for different color formats
const COLOR_PATTERNS = {
  // Hex colors: #FFF, #FFFFFF, #ffaa00
  hex3: /#([0-9a-fA-F]{3})\b/g,
  hex6: /#([0-9a-fA-F]{6})\b/g,
  
  // RGB/RGBA: rgb(255, 0, 0), rgba(255, 0, 0, 0.5)
  rgb: /rgb\s*\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)/gi,
  rgba: /rgba\s*\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*[\d.]+\s*\)/gi,
  
  // HSL/HSLA: hsl(0, 100%, 50%), hsla(0, 100%, 50%, 0.5)
  hsl: /hsl\s*\(\s*(\d{1,3})\s*,\s*(\d{1,3})%\s*,\s*(\d{1,3})%\s*\)/gi,
  hsla: /hsla\s*\(\s*(\d{1,3})\s*,\s*(\d{1,3})%\s*,\s*(\d{1,3})%\s*,\s*[\d.]+\s*\)/gi,
  
  // CSS color names (common ones)
  named: new RegExp(
    '\\b(aliceblue|antiquewhite|aqua|aquamarine|azure|beige|bisque|black|blanchedalmond|blue|blueviolet|brown|burlywood|cadetblue|chartreuse|chocolate|coral|cornflowerblue|cornsilk|crimson|cyan|darkblue|darkcyan|darkgoldenrod|darkgray|darkgreen|darkgrey|darkkhaki|darkmagenta|darkolivegreen|darkorange|darkorchid|darkred|darksalmon|darkseagreen|darkslateblue|darkslategray|darkslategrey|darkturquoise|darkviolet|deeppink|deepskyblue|dimgray|dimgrey|dodgerblue|firebrick|floralwhite|forestgreen|fuchsia|gainsboro|ghostwhite|gold|goldenrod|gray|green|greenyellow|grey|honeydew|hotpink|indianred|indigo|ivory|khaki|lavender|lavenderblush|lawngreen|lemonchiffon|lightblue|lightcoral|lightcyan|lightgoldenrodyellow|lightgray|lightgreen|lightgrey|lightpink|lightsalmon|lightseagreen|lightskyblue|lightslategray|lightslategrey|lightsteelblue|lightyellow|lime|limegreen|linen|magenta|maroon|mediumaquamarine|mediumblue|mediumorchid|mediumpurple|mediumseagreen|mediumslateblue|mediumspringgreen|mediumturquoise|mediumvioletred|midnightblue|mintcream|mistyrose|moccasin|navajowhite|navy|oldlace|olive|olivedrab|orange|orangered|orchid|palegoldenrod|palegreen|paleturquoise|palevioletred|papayawhip|peachpuff|peru|pink|plum|powderblue|purple|rebeccapurple|red|rosybrown|royalblue|saddlebrown|salmon|sandybrown|seagreen|seashell|sienna|silver|skyblue|slateblue|slategray|slategrey|snow|springgreen|steelblue|tan|teal|thistle|tomato|turquoise|violet|wheat|white|whitesmoke|yellow|yellowgreen)\\b',
    'gi'
  )
}

// Named colors mapping (partial, most common)
const NAMED_COLORS: Record<string, string> = {
  red: '#ff0000', green: '#008000', blue: '#0000ff', white: '#ffffff', black: '#000000',
  yellow: '#ffff00', cyan: '#00ffff', magenta: '#ff00ff', gray: '#808080', grey: '#808080',
  orange: '#ffa500', pink: '#ffc0cb', purple: '#800080', brown: '#a52a2a', gold: '#ffd700',
  silver: '#c0c0c0', lime: '#00ff00', olive: '#808000', navy: '#000080', teal: '#008080',
  aqua: '#00ffff', fuchsia: '#ff00ff', maroon: '#800000', coral: '#ff7f50', salmon: '#fa8072',
  tomato: '#ff6347', crimson: '#dc143c', indigo: '#4b0082', violet: '#ee82ee', plum: '#dda0dd',
  khaki: '#f0e68c', lavender: '#e6e6fa', beige: '#f5f5dc', ivory: '#fffff0', mint: '#f5fffa'
}

// Convert hex to RGB
export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
      }
    : null
}

// Convert RGB to Hex
export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => {
    const hex = x.toString(16)
    return hex.length === 1 ? '0' + hex : hex
  }).join('')
}

// Convert RGB to HSL
export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255
  g /= 255
  b /= 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0
  let s = 0
  const l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6
        break
      case g:
        h = ((b - r) / d + 2) / 6
        break
      case b:
        h = ((r - g) / d + 4) / 6
        break
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  }
}

// Expand 3-char hex to 6-char
function expandHex(hex: string): string {
  if (hex.length === 3) {
    return hex.split('').map(c => c + c).join('')
  }
  return hex
}

// Calculate luminance for sorting
function getLuminance(r: number, g: number, b: number): number {
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255
}

// Extract colors from text/code
export function extractColors(text: string): ExtractedColor[] {
  const colorMap = new Map<string, ExtractedColor>()

  // Helper to add color
  const addColor = (hex: string, source: string) => {
    const normalizedHex = hex.toLowerCase()
    const rgb = hexToRgb(normalizedHex)
    if (!rgb) return
    
    // Skip very light or very dark colors (optional)
    // const luminance = getLuminance(rgb.r, rgb.g, rgb.b)
    // if (luminance < 0.05 || luminance > 0.95) return

    if (colorMap.has(normalizedHex)) {
      const existing = colorMap.get(normalizedHex)!
      existing.count++
    } else {
      colorMap.set(normalizedHex, {
        hex: normalizedHex,
        rgb,
        hsl: rgbToHsl(rgb.r, rgb.g, rgb.b),
        count: 1,
        source
      })
    }
  }

  // Extract hex colors (6-digit)
  let match
  const hex6Regex = new RegExp(COLOR_PATTERNS.hex6.source, 'g')
  while ((match = hex6Regex.exec(text)) !== null) {
    addColor('#' + match[1], 'hex')
  }

  // Extract hex colors (3-digit)
  const hex3Regex = new RegExp(COLOR_PATTERNS.hex3.source, 'g')
  while ((match = hex3Regex.exec(text)) !== null) {
    addColor('#' + expandHex(match[1]), 'hex')
  }

  // Extract RGB
  const rgbRegex = new RegExp(COLOR_PATTERNS.rgb.source, 'gi')
  while ((match = rgbRegex.exec(text)) !== null) {
    const r = parseInt(match[1])
    const g = parseInt(match[2])
    const b = parseInt(match[3])
    if (r <= 255 && g <= 255 && b <= 255) {
      addColor(rgbToHex(r, g, b), 'rgb')
    }
  }

  // Extract RGBA (ignore alpha, just get color)
  const rgbaRegex = new RegExp(COLOR_PATTERNS.rgba.source, 'gi')
  while ((match = rgbaRegex.exec(text)) !== null) {
    const r = parseInt(match[1])
    const g = parseInt(match[2])
    const b = parseInt(match[3])
    if (r <= 255 && g <= 255 && b <= 255) {
      addColor(rgbToHex(r, g, b), 'rgba')
    }
  }

  // Extract HSL
  const hslRegex = new RegExp(COLOR_PATTERNS.hsl.source, 'gi')
  while ((match = hslRegex.exec(text)) !== null) {
    const h = parseInt(match[1])
    const s = parseInt(match[2])
    const l = parseInt(match[3])
    // Convert HSL to RGB then to Hex
    const rgb = hslToRgb(h, s, l)
    addColor(rgbToHex(rgb.r, rgb.g, rgb.b), 'hsl')
  }

  // Extract named colors
  const namedRegex = new RegExp(COLOR_PATTERNS.named.source, 'gi')
  while ((match = namedRegex.exec(text)) !== null) {
    const name = match[1].toLowerCase()
    if (NAMED_COLORS[name]) {
      addColor(NAMED_COLORS[name], 'named')
    }
  }

  // Sort by count and then by luminance for visual grouping
  return Array.from(colorMap.values())
    .sort((a, b) => {
      // First sort by count (most used first)
      if (b.count !== a.count) return b.count - a.count
      // Then sort by luminance for visual grouping
      const lumA = getLuminance(a.rgb.r, a.rgb.g, a.rgb.b)
      const lumB = getLuminance(b.rgb.r, b.rgb.g, b.rgb.b)
      return lumB - lumA
    })
}

// Convert HSL to RGB
function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  s /= 100
  l /= 100

  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs((h / 60) % 2 - 1))
  const m = l - c / 2

  let r = 0, g = 0, b = 0

  if (h >= 0 && h < 60) { r = c; g = x; b = 0 }
  else if (h >= 60 && h < 120) { r = x; g = c; b = 0 }
  else if (h >= 120 && h < 180) { r = 0; g = c; b = x }
  else if (h >= 180 && h < 240) { r = 0; g = x; b = c }
  else if (h >= 240 && h < 300) { r = x; g = 0; b = c }
  else if (h >= 300 && h < 360) { r = c; g = 0; b = x }

  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255)
  }
}

// Generate a random palette
export function generateRandomPalette(count: number = 5): ExtractedColor[] {
  const colors: ExtractedColor[] = []
  
  // Generate harmonious colors using HSL
  const baseHue = Math.random() * 360
  
  for (let i = 0; i < count; i++) {
    const hue = (baseHue + (i * (360 / count))) % 360
    const saturation = 50 + Math.random() * 40 // 50-90%
    const lightness = 40 + Math.random() * 30  // 40-70%
    
    const rgb = hslToRgb(hue, saturation, lightness)
    const hex = rgbToHex(rgb.r, rgb.g, rgb.b)
    
    colors.push({
      hex,
      rgb,
      hsl: { h: Math.round(hue), s: Math.round(saturation), l: Math.round(lightness) },
      count: 1,
      source: 'generated'
    })
  }
  
  return colors
}

// Generate palette from base color
export function generatePaletteFromColor(baseHex: string): ExtractedColor[] {
  const rgb = hexToRgb(baseHex)
  if (!rgb) return []
  
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b)
  const colors: ExtractedColor[] = []
  
  // Generate variations
  const variations = [
    { s: hsl.s, l: 20 },  // Dark
    { s: hsl.s, l: 35 },  // Darker
    { s: hsl.s, l: 50 },  // Base
    { s: hsl.s, l: 65 },  // Lighter
    { s: hsl.s, l: 85 },  // Light
  ]
  
  variations.forEach(v => {
    const newRgb = hslToRgb(hsl.h, v.s, v.l)
    const hex = rgbToHex(newRgb.r, newRgb.g, newRgb.b)
    colors.push({
      hex,
      rgb: newRgb,
      hsl: { h: hsl.h, s: v.s, l: v.l },
      count: 1,
      source: 'generated'
    })
  })
  
  return colors
}

// Generate refined palette from extracted colors
export function generatePalette(
  colors: ExtractedColor[], 
  maxColors: number = 8,
  minHueDiff: number = 15,
  minLightDiff: number = 5
): ExtractedColor[] {
  if (colors.length === 0) return []
  if (colors.length <= maxColors) return colors

  const result: ExtractedColor[] = []
  const usedHues = new Set<number>()

  // Sort by count (most used first)
  const sorted = [...colors].sort((a, b) => b.count - a.count)

  for (const color of sorted) {
    if (result.length >= maxColors) break

    // Check if this color is different enough from already selected
    const h = Math.round(color.hsl.h)
    const l = Math.round(color.hsl.l)
    
    let isDifferent = true
    for (const existing of result) {
      const existingH = Math.round(existing.hsl.h)
      const existingL = Math.round(existing.hsl.l)
      
      const hueDiff = Math.min(Math.abs(h - existingH), 360 - Math.abs(h - existingH))
      const lightDiff = Math.abs(l - existingL)
      
      if (hueDiff < minHueDiff && lightDiff < minLightDiff) {
        isDifferent = false
        break
      }
    }

    if (isDifferent) {
      result.push(color)
      usedHues.add(h)
    }
  }

  return result
}

// Generate complementary palette
export function generateComplementaryPalette(baseHexOrColors: string | ExtractedColor[]): ExtractedColor[] {
  // If array of colors, use the first one
  const baseHex = typeof baseHexOrColors === 'string' 
    ? baseHexOrColors 
    : (baseHexOrColors.length > 0 ? baseHexOrColors[0].hex : '#00ff41')
  
  const rgb = hexToRgb(baseHex)
  if (!rgb) return []
  
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b)
  const colors: ExtractedColor[] = []
  
  // Base color
  colors.push({
    hex: baseHex,
    rgb,
    hsl,
    count: 1,
    source: 'base'
  })
  
  // Complementary (opposite on color wheel)
  const compHue = (hsl.h + 180) % 360
  const compRgb = hslToRgb(compHue, hsl.s, hsl.l)
  colors.push({
    hex: rgbToHex(compRgb.r, compRgb.g, compRgb.b),
    rgb: compRgb,
    hsl: { h: compHue, s: hsl.s, l: hsl.l },
    count: 1,
    source: 'complementary'
  })
  
  // Analogous colors
  for (let i = -1; i <= 1; i += 2) {
    const analogHue = (hsl.h + i * 30 + 360) % 360
    const analogRgb = hslToRgb(analogHue, hsl.s, hsl.l)
    colors.push({
      hex: rgbToHex(analogRgb.r, analogRgb.g, analogRgb.b),
      rgb: analogRgb,
      hsl: { h: analogHue, s: hsl.s, l: hsl.l },
      count: 1,
      source: 'analogous'
    })
  }
  
  return colors
}

// Extract colors from image using Canvas API
export async function extractColorsFromImage(
  imageSource: string | File,
  options: {
    maxColors?: number
    sampleSize?: number
    quality?: number
  } = {}
): Promise<ExtractedColor[]> {
  const { maxColors = 10, sampleSize = 100, quality = 10 } = options

  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'Anonymous'

    img.onload = () => {
      try {
        // Create canvas and draw image
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        
        if (!ctx) {
          reject(new Error('Could not get canvas context'))
          return
        }

        // Scale down for performance
        const scale = Math.min(1, sampleSize / Math.max(img.width, img.height))
        canvas.width = img.width * scale
        canvas.height = img.height * scale

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

        // Get pixel data
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
        const pixels = imageData.data

        // Color quantization map
        const colorMap = new Map<string, { count: number; r: number; g: number; b: number }>()

        // Sample pixels
        for (let i = 0; i < pixels.length; i += 4 * quality) {
          const r = pixels[i]
          const g = pixels[i + 1]
          const b = pixels[i + 2]
          const a = pixels[i + 3]

          // Skip transparent pixels
          if (a < 128) continue

          // Quantize colors to reduce similar colors
          const quantR = Math.round(r / 16) * 16
          const quantG = Math.round(g / 16) * 16
          const quantB = Math.round(b / 16) * 16

          const key = `${quantR},${quantG},${quantB}`

          if (colorMap.has(key)) {
            const existing = colorMap.get(key)!
            existing.count++
          } else {
            colorMap.set(key, { count: 1, r: quantR, g: quantG, b: quantB })
          }
        }

        // Convert to array and sort by count
        const sortedColors = Array.from(colorMap.entries())
          .sort((a, b) => b[1].count - a[1].count)
          .slice(0, maxColors * 2) // Get more than needed for filtering

        // Filter out too similar colors
        const result: ExtractedColor[] = []
        
        for (const [, data] of sortedColors) {
          if (result.length >= maxColors) break

          // Skip very dark or very light colors
          const luminance = getLuminance(data.r, data.g, data.b)
          if (luminance < 0.05 || luminance > 0.95) continue

          // Check similarity with existing colors
          const newHsl = rgbToHsl(data.r, data.g, data.b)
          let isDifferent = true

          for (const existing of result) {
            const hueDiff = Math.min(
              Math.abs(newHsl.h - existing.hsl.h),
              360 - Math.abs(newHsl.h - existing.hsl.h)
            )
            const lightDiff = Math.abs(newHsl.l - existing.hsl.l)

            if (hueDiff < 20 && lightDiff < 10) {
              isDifferent = false
              break
            }
          }

          if (isDifferent) {
            const hex = rgbToHex(data.r, data.g, data.b)
            result.push({
              hex,
              rgb: { r: data.r, g: data.g, b: data.b },
              hsl: newHsl,
              count: data.count,
              source: 'image'
            })
          }
        }

        resolve(result)
      } catch (error) {
        reject(error)
      }
    }

    img.onerror = () => {
      reject(new Error('Failed to load image'))
    }

    // Load image
    if (typeof imageSource === 'string') {
      img.src = imageSource
    } else {
      const reader = new FileReader()
      reader.onload = (e) => {
        img.src = e.target?.result as string
      }
      reader.onerror = () => {
        reject(new Error('Failed to read file'))
      }
      reader.readAsDataURL(imageSource)
    }
  })
}

// Generate palette dominant colors from image
export async function generatePaletteFromImage(
  imageSource: string | File,
  maxColors: number = 6
): Promise<ExtractedColor[]> {
  const colors = await extractColorsFromImage(imageSource, {
    maxColors,
    sampleSize: 150,
    quality: 5
  })
  
  return colors
}
