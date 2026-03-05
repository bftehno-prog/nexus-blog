import { NextRequest, NextResponse } from 'next/server'

// Deterministic random number generator
function createRandom(seed: number) {
  return () => {
    seed = (seed * 9301 + 49297) % 233280
    return seed / 233280
  }
}

// Generate mandala pattern
function generateMandala(random: () => number, mainColor: string, accentColor: string): string {
  const cx = 256, cy = 256
  let paths = ''
  
  // Outer circle
  paths += `<circle cx="${cx}" cy="${cy}" r="200" fill="none" stroke="${mainColor}" stroke-width="2"/>`
  paths += `<circle cx="${cx}" cy="${cy}" r="180" fill="none" stroke="${accentColor}" stroke-width="1"/>`
  
  // Petals layers
  const layers = [
    { r: 160, petals: 12, size: 40 },
    { r: 120, petals: 8, size: 35 },
    { r: 80, petals: 6, size: 30 },
    { r: 40, petals: 6, size: 20 },
  ]
  
  layers.forEach((layer, li) => {
    for (let i = 0; i < layer.petals; i++) {
      const angle = (i / layer.petals) * Math.PI * 2 - Math.PI / 2
      const x = cx + Math.cos(angle) * layer.r
      const y = cy + Math.sin(angle) * layer.r
      
      // Petal shape
      const petalAngle = angle * 180 / Math.PI + 90
      paths += `<ellipse cx="${x}" cy="${y}" rx="${layer.size}" ry="${layer.size/2.5}" 
                fill="none" stroke="${li % 2 === 0 ? mainColor : accentColor}" stroke-width="1.5"
                transform="rotate(${petalAngle} ${x} ${y})"/>`
    }
    paths += `<circle cx="${cx}" cy="${cy}" r="${layer.r}" fill="none" stroke="${accentColor}" stroke-width="0.5" stroke-dasharray="4,4"/>`
  })
  
  // Center dot
  paths += `<circle cx="${cx}" cy="${cy}" r="12" fill="${mainColor}"/>`
  
  // Decorative dots
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2
    const x = cx + Math.cos(angle) * 195
    const y = cy + Math.sin(angle) * 195
    paths += `<circle cx="${x}" cy="${y}" r="3" fill="${mainColor}"/>`
  }
  
  return paths
}

// Generate geometric pattern
function generateGeometric(random: () => number, mainColor: string, accentColor: string): string {
  const cx = 256, cy = 256
  let paths = ''
  
  // Nested triangles
  const sizes = [180, 140, 100, 60]
  sizes.forEach((size, i) => {
    const rotation = i * 30
    const points = []
    for (let j = 0; j < 3; j++) {
      const angle = (j / 3) * Math.PI * 2 - Math.PI / 2 + (rotation * Math.PI / 180)
      points.push(`${cx + Math.cos(angle) * size},${cy + Math.sin(angle) * size}`)
    }
    paths += `<polygon points="${points.join(' ')}" fill="none" stroke="${i % 2 === 0 ? mainColor : accentColor}" stroke-width="${2 - i * 0.3}"/>`
  })
  
  // Circles
  paths += `<circle cx="${cx}" cy="${cy}" r="180" fill="none" stroke="${mainColor}" stroke-width="1"/>`
  paths += `<circle cx="${cx}" cy="${cy}" r="150" fill="none" stroke="${accentColor}" stroke-width="0.5"/>`
  
  // Hexagon
  const hexPoints = []
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 - Math.PI / 2
    hexPoints.push(`${cx + Math.cos(angle) * 120},${cy + Math.sin(angle) * 120}`)
  }
  paths += `<polygon points="${hexPoints.join(' ')}" fill="none" stroke="${mainColor}" stroke-width="1.5"/>`
  
  // Lines from center
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 - Math.PI / 2
    paths += `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(angle) * 180}" y2="${cy + Math.sin(angle) * 180}" stroke="${accentColor}" stroke-width="0.5"/>`
  }
  
  // Center
  paths += `<circle cx="${cx}" cy="${cy}" r="15" fill="${mainColor}"/>`
  
  return paths
}

// Generate rose
function generateRose(random: () => number, mainColor: string, accentColor: string): string {
  const cx = 256, cy = 240
  let paths = ''
  
  // Rose petals - spiral pattern
  const petalCount = 5
  for (let i = 0; i < petalCount; i++) {
    const angle = (i / petalCount) * Math.PI * 2
    const petalX = cx + Math.cos(angle) * 30
    const petalY = cy + Math.sin(angle) * 30
    
    // Outer petal
    paths += `<path d="M ${petalX} ${petalY} 
              Q ${petalX + 40} ${petalY - 50}, ${petalX} ${petalY - 70}
              Q ${petalX - 40} ${petalY - 50}, ${petalX} ${petalY}" 
              fill="none" stroke="${mainColor}" stroke-width="2"/>`
  }
  
  // Inner spiral
  paths += `<path d="M ${cx} ${cy} Q ${cx+20} ${cy-20}, ${cx} ${cy-40} Q ${cx-20} ${cy-20}, ${cx} ${cy}" fill="none" stroke="${mainColor}" stroke-width="1.5"/>`
  
  // Stem
  paths += `<path d="M ${cx} ${cy + 30} Q ${cx - 20} ${cy + 80}, ${cx} ${cy + 150} Q ${cx + 30} ${cy + 200}, ${cx - 10} ${cy + 250}" fill="none" stroke="${mainColor}" stroke-width="2"/>`
  
  // Leaves
  paths += `<path d="M ${cx} ${cy + 100} Q ${cx - 50} ${cy + 80}, ${cx - 60} ${cy + 110} Q ${cx - 40} ${cy + 100}, ${cx} ${cy + 100}" fill="none" stroke="${mainColor}" stroke-width="1.5"/>`
  paths += `<path d="M ${cx} ${cy + 150} Q ${cx + 50} ${cy + 130}, ${cx + 60} ${cy + 160} Q ${cx + 40} ${cy + 150}, ${cx} ${cy + 150}" fill="none" stroke="${mainColor}" stroke-width="1.5"/>`
  
  // Thorns
  paths += `<path d="M ${cx - 5} ${cy + 80} L ${cx - 15} ${cy + 85} L ${cx - 5} ${cy + 90}" fill="${mainColor}"/>`
  paths += `<path d="M ${cx + 5} ${cy + 130} L ${cx + 15} ${cy + 135} L ${cx + 5} ${cy + 140}" fill="${mainColor}"/>`
  
  return paths
}

// Generate skull
function generateSkull(random: () => number, mainColor: string, accentColor: string): string {
  const cx = 256, cy = 240
  let paths = ''
  
  // Skull outline
  paths += `<ellipse cx="${cx}" cy="${cy}" rx="100" ry="120" fill="none" stroke="${mainColor}" stroke-width="2"/>`
  
  // Forehead detail
  paths += `<path d="M ${cx - 80} ${cy - 60} Q ${cx} ${cy - 100}, ${cx + 80} ${cy - 60}" fill="none" stroke="${accentColor}" stroke-width="1"/>`
  
  // Eye sockets
  paths += `<ellipse cx="${cx - 40}" cy="${cy}" rx="30" ry="35" fill="${mainColor}"/>`
  paths += `<ellipse cx="${cx + 40}" cy="${cy}" rx="30" ry="35" fill="${mainColor}"/>`
  
  // Nose
  paths += `<path d="M ${cx} ${cy + 30} L ${cx - 15} ${cy + 60} M ${cx} ${cy + 30} L ${cx + 15} ${cy + 60}" fill="none" stroke="${mainColor}" stroke-width="2"/>`
  
  // Teeth outline
  paths += `<rect x="${cx - 50}" y="${cy + 70}" width="100" height="40" fill="none" stroke="${mainColor}" stroke-width="2"/>`
  
  // Teeth lines
  for (let i = 0; i < 5; i++) {
    const x = cx - 40 + i * 20
    paths += `<line x1="${x}" y1="${cy + 70}" x2="${x}" y2="${cy + 110}" stroke="${mainColor}" stroke-width="1.5"/>`
  }
  
  // Decorative dots around eyes
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2
    const x = cx - 40 + Math.cos(angle) * 40
    const y = cy + Math.sin(angle) * 45
    paths += `<circle cx="${x}" cy="${y}" r="2" fill="${accentColor}"/>`
  }
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2
    const x = cx + 40 + Math.cos(angle) * 40
    const y = cy + Math.sin(angle) * 45
    paths += `<circle cx="${x}" cy="${y}" r="2" fill="${accentColor}"/>`
  }
  
  return paths
}

// Generate dragon
function generateDragon(random: () => number, mainColor: string, accentColor: string): string {
  let paths = ''
  
  // Dragon body - serpentine
  paths += `<path d="M 150 350 
            Q 100 300, 150 250 
            Q 200 200, 180 150 
            Q 160 100, 220 80
            Q 280 60, 320 100
            Q 360 140, 340 200
            Q 320 260, 380 280
            Q 440 300, 420 350" 
            fill="none" stroke="${mainColor}" stroke-width="3"/>`
  
  // Dragon head
  paths += `<path d="M 220 80 Q 200 50, 230 40 Q 260 30, 280 50 Q 300 70, 280 80" fill="none" stroke="${mainColor}" stroke-width="2"/>`
  
  // Eye
  paths += `<circle cx="245" cy="55" r="5" fill="${mainColor}"/>`
  
  // Horns
  paths += `<path d="M 230 40 Q 220 20, 200 30" fill="none" stroke="${mainColor}" stroke-width="2"/>`
  paths += `<path d="M 260 35 Q 260 10, 280 20" fill="none" stroke="${mainColor}" stroke-width="2"/>`
  
  // Scales along body
  const scalePoints = [[150, 280], [160, 180], [200, 120], [280, 140], [330, 230], [390, 310]]
  scalePoints.forEach(([x, y]) => {
    paths += `<path d="M ${x-10} ${y} Q ${x} ${y-15}, ${x+10} ${y} Q ${x} ${y+5}, ${x-10} ${y}" fill="none" stroke="${accentColor}" stroke-width="1"/>`
  })
  
  // Wings
  paths += `<path d="M 180 150 Q 120 100, 80 120 Q 100 80, 140 90 Q 100 50, 80 70 Q 90 40, 130 50 Q 100 20, 120 30" fill="none" stroke="${mainColor}" stroke-width="1.5"/>`
  
  // Claws
  paths += `<path d="M 420 350 L 400 380 M 420 350 L 420 385 M 420 350 L 440 380" fill="none" stroke="${mainColor}" stroke-width="2"/>`
  
  return paths
}

// Generate heart
function generateHeart(random: () => number, mainColor: string, accentColor: string): string {
  const cx = 256, cy = 256
  let paths = ''
  
  // Main heart shape
  paths += `<path d="M ${cx} ${cy + 80} 
            C ${cx - 100} ${cy}, ${cx - 120} ${cy - 80}, ${cx} ${cy - 40}
            C ${cx + 120} ${cy - 80}, ${cx + 100} ${cy}, ${cx} ${cy + 80}" 
            fill="none" stroke="${mainColor}" stroke-width="3"/>`
  
  // Inner line
  paths += `<path d="M ${cx} ${cy + 50} 
            C ${cx - 70} ${cy - 10}, ${cx - 80} ${cy - 60}, ${cx} ${cy - 25}
            C ${cx + 80} ${cy - 60}, ${cx + 70} ${cy - 10}, ${cx} ${cy + 50}" 
            fill="none" stroke="${accentColor}" stroke-width="1.5"/>`
  
  // Decorative swirls
  paths += `<path d="M ${cx - 80} ${cy - 40} Q ${cx - 100} ${cy - 70}, ${cx - 70} ${cy - 90}" fill="none" stroke="${accentColor}" stroke-width="1"/>`
  paths += `<path d="M ${cx + 80} ${cy - 40} Q ${cx + 100} ${cy - 70}, ${cx + 70} ${cy - 90}" fill="none" stroke="${accentColor}" stroke-width="1"/>`
  
  // Crown of thorns (optional detail)
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI - Math.PI / 2
    const x1 = cx + Math.cos(angle) * 55
    const y1 = cy - 35 + Math.sin(angle) * 20
    const x2 = x1 + Math.cos(angle + 0.3) * 15
    const y2 = y1 + Math.sin(angle + 0.3) * 15
    paths += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${accentColor}" stroke-width="1"/>`
  }
  
  return paths
}

// Generate minimalist design
function generateMinimalist(random: () => number, mainColor: string, accentColor: string): string {
  const cx = 256, cy = 256
  const type = Math.floor(random() * 5)
  let paths = ''
  
  if (type === 0) {
    // Mountain range
    paths += `<path d="M 80 350 L 150 200 L 200 280 L 280 150 L 360 280 L 420 200 L 480 350" fill="none" stroke="${mainColor}" stroke-width="2"/>`
    paths += `<circle cx="420" cy="120" r="25" fill="none" stroke="${mainColor}" stroke-width="1.5"/>`
  } else if (type === 1) {
    // Simple arrow
    paths += `<line x1="150" y1="256" x2="362" y2="256" stroke="${mainColor}" stroke-width="2"/>`
    paths += `<polyline points="310,210 362,256 310,302" fill="none" stroke="${mainColor}" stroke-width="2"/>`
  } else if (type === 2) {
    // Feather
    paths += `<path d="M 256 100 Q 200 200, 220 300 Q 256 400, 256 420" fill="none" stroke="${mainColor}" stroke-width="2"/>`
    paths += `<path d="M 256 100 Q 300 150, 280 200 Q 260 220, 256 200" fill="none" stroke="${mainColor}" stroke-width="1"/>`
    paths += `<path d="M 256 180 Q 320 200, 290 250 Q 260 270, 256 240" fill="none" stroke="${mainColor}" stroke-width="1"/>`
    paths += `<path d="M 256 260 Q 310 280, 280 320 Q 260 340, 256 310" fill="none" stroke="${mainColor}" stroke-width="1"/>`
  } else if (type === 3) {
    // Wave
    paths += `<path d="M 100 256 Q 180 200, 256 256 Q 332 312, 412 256" fill="none" stroke="${mainColor}" stroke-width="2"/>`
    paths += `<path d="M 120 290 Q 190 240, 256 290 Q 322 340, 392 290" fill="none" stroke="${accentColor}" stroke-width="1.5"/>`
  } else {
    // Unalome symbol
    paths += `<path d="M 256 380 Q 256 350, 270 320 Q 290 280, 250 250 Q 210 220, 260 180 Q 310 140, 256 100" fill="none" stroke="${mainColor}" stroke-width="2"/>`
    paths += `<circle cx="256" cy="100" r="8" fill="${mainColor}"/>`
    paths += `<circle cx="256" cy="400" r="4" fill="${mainColor}"/>`
  }
  
  return paths
}

// Generate tribal design
function generateTribal(random: () => number, mainColor: string, accentColor: string): string {
  const cx = 256, cy = 256
  let paths = ''
  
  // Bold tribal curves
  paths += `<path d="M ${cx} 80 
            Q 350 120, 380 200 
            Q 400 280, 350 340 
            Q 300 400, ${cx} 430 
            Q 200 400, 150 340 
            Q 100 280, 120 200 
            Q 150 120, ${cx} 80" 
            fill="none" stroke="${mainColor}" stroke-width="4"/>`
  
  // Inner tribal
  paths += `<path d="M ${cx} 130 
            Q 310 160, 330 220 
            Q 350 280, 310 330 
            Q 270 380, ${cx} 390 
            Q 230 380, 190 330 
            Q 150 280, 170 220 
            Q 190 160, ${cx} 130" 
            fill="none" stroke="${mainColor}" stroke-width="3"/>`
  
  // Spikes
  const spikeAngles = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5]
  spikeAngles.forEach((mult) => {
    const angle = mult * Math.PI / 4
    const r1 = 160
    const r2 = 200
    const x1 = cx + Math.cos(angle) * r1
    const y1 = cy + Math.sin(angle) * r1
    const x2 = cx + Math.cos(angle) * r2
    const y2 = cy + Math.sin(angle) * r2
    paths += `<path d="M ${x1} ${y1} L ${x2} ${y2} L ${cx + Math.cos(angle + 0.15) * (r1 + 20)} ${cy + Math.sin(angle + 0.15) * (r1 + 20)}" fill="${mainColor}"/>`
  })
  
  // Center
  paths += `<circle cx="${cx}" cy="${cy}" r="30" fill="none" stroke="${mainColor}" stroke-width="2"/>`
  paths += `<circle cx="${cx}" cy="${cy}" r="15" fill="${mainColor}"/>`
  
  return paths
}

// Generate dotwork pattern
function generateDotwork(random: () => number, mainColor: string, accentColor: string): string {
  const cx = 256, cy = 256
  let paths = ''
  
  // Create circular gradient of dots
  for (let r = 20; r <= 180; r += 20) {
    const circumference = 2 * Math.PI * r
    const numDots = Math.floor(circumference / 15)
    const dotSize = 1 + (180 - r) / 60
    
    for (let i = 0; i < numDots; i++) {
      const angle = (i / numDots) * Math.PI * 2
      const x = cx + Math.cos(angle) * r
      const y = cy + Math.sin(angle) * r
      paths += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${dotSize.toFixed(1)}" fill="${mainColor}"/>`
    }
  }
  
  // Outline circle
  paths += `<circle cx="${cx}" cy="${cy}" r="185" fill="none" stroke="${mainColor}" stroke-width="1.5"/>`
  
  // Center cluster
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2
    const x = cx + Math.cos(angle) * 10
    const y = cy + Math.sin(angle) * 10
    paths += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="${mainColor}"/>`
  }
  paths += `<circle cx="${cx}" cy="${cy}" r="4" fill="${mainColor}"/>`
  
  return paths
}

// Generate Japanese style
function generateJapanese(random: () => number, mainColor: string, accentColor: string): string {
  let paths = ''
  
  // Koi fish
  const koiPath = `M 150 280 
                  Q 120 250, 140 220 
                  Q 160 190, 200 180 
                  Q 250 170, 300 190 
                  Q 350 210, 380 250 
                  Q 400 280, 380 300 
                  Q 340 330, 280 340 
                  Q 220 350, 170 330 
                  Q 130 310, 150 280`
  
  paths += `<path d="${koiPath}" fill="none" stroke="${mainColor}" stroke-width="2.5"/>`
  
  // Koi details (scales pattern)
  const scalePositions = [[180, 220], [220, 200], [260, 195], [300, 210], [330, 250], [340, 290], [310, 320], [260, 330], [200, 320]]
  scalePositions.forEach(([x, y]) => {
    paths += `<path d="M ${x-8} ${y} Q ${x} ${y-8}, ${x+8} ${y}" fill="none" stroke="${accentColor}" stroke-width="1"/>`
  })
  
  // Tail fin
  paths += `<path d="M 150 280 Q 120 260, 100 290 Q 90 310, 120 310 Q 140 300, 150 280" fill="none" stroke="${mainColor}" stroke-width="1.5"/>`
  paths += `<path d="M 150 280 Q 130 290, 110 320 Q 100 340, 130 330 Q 150 310, 150 280" fill="none" stroke="${mainColor}" stroke-width="1.5"/>`
  
  // Eye
  paths += `<circle cx="360" cy="260" r="8" fill="none" stroke="${mainColor}" stroke-width="1.5"/>`
  paths += `<circle cx="362" cy="260" r="3" fill="${mainColor}"/>`
  
  // Waves
  paths += `<path d="M 50 400 Q 100 380, 150 400 Q 200 420, 250 400 Q 300 380, 350 400 Q 400 420, 462 400" fill="none" stroke="${accentColor}" stroke-width="1"/>`
  paths += `<path d="M 50 420 Q 100 440, 150 420 Q 200 400, 250 420 Q 300 440, 350 420 Q 400 400, 462 420" fill="none" stroke="${accentColor}" stroke-width="0.5"/>`
  
  // Cherry blossom petals floating
  const petalPositions = [[400, 150], [420, 200], [80, 150], [100, 180]]
  petalPositions.forEach(([x, y]) => {
    paths += `<ellipse cx="${x}" cy="${y}" rx="12" ry="6" fill="none" stroke="${accentColor}" stroke-width="1" transform="rotate(${random() * 60} ${x} ${y})"/>`
  })
  
  return paths
}

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json()

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 })
    }

    // Generate unique seed
    const seed = prompt.split('').reduce((a, b) => ((a << 5) - a + b.charCodeAt(0)) | 0, 0) + Date.now()
    const random = createRandom(seed)

    // Determine style from prompt
    const promptLower = prompt.toLowerCase()
    
    // Color settings
    const isColorful = promptLower.includes('colorful') || promptLower.includes('цветн')
    const mainColor = isColorful ? `hsl(${Math.floor(random() * 360)}, 70%, 40%)` : '#000000'
    const accentColor = isColorful ? `hsl(${Math.floor(random() * 360)}, 60%, 50%)` : '#333333'

    // Select design based on prompt keywords
    let design = ''
    
    if (promptLower.includes('rose') || promptLower.includes('роза') || promptLower.includes('flower')) {
      design = generateRose(random, mainColor, accentColor)
    } else if (promptLower.includes('skull') || promptLower.includes('череп') || promptLower.includes('death')) {
      design = generateSkull(random, mainColor, accentColor)
    } else if (promptLower.includes('dragon') || promptLower.includes('дракон')) {
      design = generateDragon(random, mainColor, accentColor)
    } else if (promptLower.includes('heart') || promptLower.includes('сердце')) {
      design = generateHeart(random, mainColor, accentColor)
    } else if (promptLower.includes('geometric') || promptLower.includes('геометр')) {
      design = generateGeometric(random, mainColor, accentColor)
    } else if (promptLower.includes('minimal') || promptLower.includes('миним')) {
      design = generateMinimalist(random, mainColor, accentColor)
    } else if (promptLower.includes('tribal') || promptLower.includes('племен')) {
      design = generateTribal(random, mainColor, accentColor)
    } else if (promptLower.includes('dotwork') || promptLower.includes('дотворк') || promptLower.includes('point')) {
      design = generateDotwork(random, mainColor, accentColor)
    } else if (promptLower.includes('japanese') || promptLower.includes('япон') || promptLower.includes('koi') || promptLower.includes('fish')) {
      design = generateJapanese(random, mainColor, accentColor)
    } else {
      // Default to mandala
      design = generateMandala(random, mainColor, accentColor)
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
      <rect width="512" height="512" fill="#ffffff"/>
      ${design}
    </svg>`

    const base64Image = Buffer.from(svg).toString('base64')

    return NextResponse.json({
      success: true,
      image: base64Image,
      prompt: prompt
    })

  } catch (error) {
    console.error('Tattoo generation error:', error)
    return NextResponse.json({ error: 'Failed to generate design' }, { status: 500 })
  }
}
