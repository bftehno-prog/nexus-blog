import { NextRequest, NextResponse } from 'next/server'
import { getBlogSettings, updateBlogSetting } from '@/lib/blog'

// GET /api/settings - Get blog settings
export async function GET() {
  try {
    const settings = await getBlogSettings()
    return NextResponse.json({ success: true, data: settings })
  } catch (error) {
    console.error('Error fetching settings:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch settings' },
      { status: 500 }
    )
  }
}

// PUT /api/settings - Update blog settings
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    
    for (const [key, value] of Object.entries(body)) {
      await updateBlogSetting(key, value)
    }

    const settings = await getBlogSettings()
    return NextResponse.json({ success: true, data: settings })
  } catch (error) {
    console.error('Error updating settings:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update settings' },
      { status: 500 }
    )
  }
}
