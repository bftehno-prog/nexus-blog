import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { generateSlug } from '@/lib/blog'

// GET /api/tags - Get all tags
export async function GET() {
  try {
    const tags = await db.tag.findMany({
      include: {
        posts: {
          where: {
            post: { status: 'PUBLISHED' }
          }
        }
      },
      orderBy: [
        { type: 'asc' },
        { name: 'asc' }
      ]
    })

    // Transform to include post count
    const formattedTags = tags.map(tag => ({
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
      type: tag.type,
      color: tag.color,
      description: tag.description,
      createdAt: tag.createdAt,
      updatedAt: tag.updatedAt,
      _count: { posts: tag.posts.length }
    }))

    return NextResponse.json({ success: true, data: formattedTags })
  } catch (error) {
    console.error('Error fetching tags:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch tags' },
      { status: 500 }
    )
  }
}

// POST /api/tags - Create a new tag
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, slug, type, color, description } = body

    if (!name) {
      return NextResponse.json(
        { success: false, error: 'Name is required' },
        { status: 400 }
      )
    }

    const tagSlug = slug || generateSlug(name)

    // Check if slug already exists
    const existingTag = await db.tag.findUnique({
      where: { slug: tagSlug }
    })

    if (existingTag) {
      return NextResponse.json(
        { success: false, error: 'A tag with this slug already exists' },
        { status: 400 }
      )
    }

    const tag = await db.tag.create({
      data: {
        name,
        slug: tagSlug,
        type: type || 'THEME',
        color: color || '#00ff41',
        description
      }
    })

    return NextResponse.json({ success: true, data: tag })
  } catch (error) {
    console.error('Error creating tag:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create tag' },
      { status: 500 }
    )
  }
}
