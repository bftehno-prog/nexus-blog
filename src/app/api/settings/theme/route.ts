import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Load theme settings
export async function GET() {
  try {
    const themeStyleSetting = await db.setting.findUnique({
      where: { key: 'theme_style' }
    })
    const colorModeSetting = await db.setting.findUnique({
      where: { key: 'color_mode' }
    })

    return NextResponse.json({
      themeStyle: themeStyleSetting?.value || 'cyberpunk',
      colorMode: colorModeSetting?.value || 'dark'
    })
  } catch (error) {
    console.error('Error loading theme settings:', error)
    return NextResponse.json({
      themeStyle: 'cyberpunk',
      colorMode: 'dark'
    })
  }
}

// POST - Save theme settings
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { themeStyle, colorMode } = body

    // Validate values
    const validStyles = ['cyberpunk', 'minimal', 'classic']
    const validModes = ['dark', 'light']

    if (themeStyle && !validStyles.includes(themeStyle)) {
      return NextResponse.json({ error: 'Invalid theme style' }, { status: 400 })
    }
    if (colorMode && !validModes.includes(colorMode)) {
      return NextResponse.json({ error: 'Invalid color mode' }, { status: 400 })
    }

    // Save to database
    if (themeStyle) {
      await db.setting.upsert({
        where: { key: 'theme_style' },
        update: { value: themeStyle },
        create: { key: 'theme_style', value: themeStyle }
      })
    }

    if (colorMode) {
      await db.setting.upsert({
        where: { key: 'color_mode' },
        update: { value: colorMode },
        create: { key: 'color_mode', value: colorMode }
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error saving theme settings:', error)
    return NextResponse.json({ error: 'Failed to save theme settings' }, { status: 500 })
  }
}
