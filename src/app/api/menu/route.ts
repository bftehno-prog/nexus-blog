import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/menu - Get all menu items
export async function GET() {
  try {
    const menuItems = await db.menuItem.findMany({
      where: { parentId: null },
      include: {
        children: {
          orderBy: { order: 'asc' }
        }
      },
      orderBy: { order: 'asc' }
    })

    return NextResponse.json({ menuItems })
  } catch (error) {
    console.error('Error fetching menu items:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/menu - Create a new menu item
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { label, url, description, imageUrl, icon, parentId, openInNewTab } = body

    if (!label || !url) {
      return NextResponse.json({ error: 'Label and URL are required' }, { status: 400 })
    }

    // Get the max order for the same level
    const siblings = await db.menuItem.findMany({
      where: { parentId: parentId || null },
      select: { order: true }
    })
    const maxOrder = siblings.length > 0 ? Math.max(...siblings.map(s => s.order)) : -1

    const menuItem = await db.menuItem.create({
      data: {
        label,
        url,
        description,
        imageUrl,
        icon,
        parentId: parentId || null,
        openInNewTab: openInNewTab || false,
        order: maxOrder + 1
      }
    })

    return NextResponse.json({ menuItem })
  } catch (error) {
    console.error('Error creating menu item:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT /api/menu - Update menu items order
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { items } = body // Array of { id, order, parentId }

    // Update each item
    for (const item of items) {
      await db.menuItem.update({
        where: { id: item.id },
        data: {
          order: item.order,
          parentId: item.parentId || null
        }
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error updating menu items:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
