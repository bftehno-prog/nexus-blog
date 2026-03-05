import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { generateSlug } from '@/lib/blog'

// GET /api/tags/[id]
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const tag = await db.tag.findUnique({
      where: { id },
      include: { 
        _count: { select: { posts: true } }
      }
    })

    if (!tag) {
      return NextResponse.json({ success: false, error: 'Tag not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: tag })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to fetch tag' }, { status: 500 })
  }
}

// PUT /api/tags/[id]
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { name, slug, type, color, description } = body

    const existing = await db.tag.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Tag not found' }, { status: 404 })
    }

    const tagSlug = slug || generateSlug(name)

    // Check slug uniqueness
    if (tagSlug !== existing.slug) {
      const slugExists = await db.tag.findUnique({ where: { slug: tagSlug } })
      if (slugExists) {
        return NextResponse.json({ success: false, error: 'Slug already exists' }, { status: 400 })
      }
    }

    const tag = await db.tag.update({
      where: { id },
      data: { 
        name: name || existing.name,
        slug: tagSlug,
        type: type || existing.type,
        color: color || existing.color,
        description: description !== undefined ? description : existing.description
      }
    })

    return NextResponse.json({ success: true, data: tag })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to update tag' }, { status: 500 })
  }
}

// DELETE /api/tags/[id]
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    await db.tag.delete({ where: { id } })
    return NextResponse.json({ success: true, message: 'Tag deleted' })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to delete tag' }, { status: 500 })
  }
}
