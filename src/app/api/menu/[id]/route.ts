import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/menu/[id] - Get single menu item
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const menuItem = await db.menuItem.findUnique({
      where: { id },
      include: {
        children: { orderBy: { order: 'asc' } }
      }
    })

    if (!menuItem) {
      return NextResponse.json({ error: 'Menu item not found' }, { status: 404 })
    }

    return NextResponse.json({ menuItem })
  } catch (error) {
    console.error('Error fetching menu item:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT /api/menu/[id] - Update menu item
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { label, url, description, imageUrl, icon, isVisible, openInNewTab, order } = body

    const menuItem = await db.menuItem.update({
      where: { id },
      data: {
        label,
        url,
        description,
        imageUrl,
        icon,
        isVisible,
        openInNewTab,
        order
      }
    })

    return NextResponse.json({ menuItem })
  } catch (error) {
    console.error('Error updating menu item:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/menu/[id] - Delete menu item
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    await db.menuItem.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting menu item:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
