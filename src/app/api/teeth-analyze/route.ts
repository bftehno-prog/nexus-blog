import { NextRequest, NextResponse } from 'next/server'
import { analyzeImage } from 'z-ai-web-dev-sdk'

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()
    const { image } = data

    if (!image) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 })
    }

    // Use VLM to analyze the image and detect teeth
    const analysisPrompt = `Analyze this image and identify the teeth/teeth area. 

Return a JSON object with:
1. "found": boolean - whether teeth were found
2. "description": string - brief description of what you see
3. "regions": array of objects with "x", "y", "width", "height" representing bounding boxes of teeth areas (normalized 0-1)

If teeth are found, describe the approximate location in the image.

Response must be valid JSON only.`

    const analysis = await analyzeImage({
      image: image,
      prompt: analysisPrompt
    })

    // Parse the analysis result
    let teethInfo
    try {
      // Try to extract JSON from the response
      const jsonMatch = analysis.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        teethInfo = JSON.parse(jsonMatch[0])
      } else {
        teethInfo = { found: false, description: analysis }
      }
    } catch {
      teethInfo = { found: false, description: analysis }
    }

    // For now, return a simple mask placeholder
    // In a production environment, you would generate an actual segmentation mask
    // based on the VLM analysis
    
    if (teethInfo.found && teethInfo.regions && teethInfo.regions.length > 0) {
      // Create a simple mask based on detected regions
      // This is a simplified approach - real implementation would use proper segmentation
      
      return NextResponse.json({
        found: true,
        description: teethInfo.description,
        regions: teethInfo.regions,
        // Note: For actual teeth detection, you would generate a proper mask
        // Here we return guidance for the user to manually select
        needsManualSelection: true
      })
    }

    return NextResponse.json({
      found: false,
      description: teethInfo.description || 'Could not detect teeth in the image',
      needsManualSelection: true
    })
  } catch (error) {
    console.error('Teeth analysis error:', error)
    return NextResponse.json(
      { error: 'Failed to analyze image', needsManualSelection: true },
      { status: 500 }
    )
  }
}
