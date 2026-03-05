import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { generateSlug } from '@/lib/blog'

// GET /api/posts - Get all posts with pagination and filters
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1')
    const perPage = parseInt(searchParams.get('perPage') || '10')
    const categoryId = searchParams.get('categoryId')
    const tagId = searchParams.get('tagId')
    const search = searchParams.get('search')
    const status = searchParams.get('status')

    const where: Record<string, unknown> = {}

    if (status) {
      where.status = status
    } else {
      where.status = 'PUBLISHED'
    }

    if (categoryId) {
      where.categoryId = categoryId
    }

    if (tagId) {
      where.tags = { some: { tagId } }
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { excerpt: { contains: search } },
        { content: { contains: search } }
      ]
    }

    const skip = (page - 1) * perPage

    const [posts, total] = await Promise.all([
      db.post.findMany({
        where,
        include: {
          author: { select: { id: true, name: true, email: true, avatar: true } },
          category: { select: { id: true, name: true, slug: true, color: true } },
          tags: { include: { tag: { select: { id: true, name: true, slug: true } } } },
          _count: { select: { comments: { where: { status: 'APPROVED' } } } }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: perPage
      }),
      db.post.count({ where })
    ])

    return NextResponse.json({
      success: true,
      data: {
        posts,
        pagination: {
          page,
          perPage,
          totalItems: total,
          totalPages: Math.ceil(total / perPage),
          hasNext: skip + perPage < total,
          hasPrev: page > 1
        }
      }
    })
  } catch (error) {
    console.error('Error fetching posts:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch posts' },
      { status: 500 }
    )
  }
}

// POST /api/posts - Create a new post
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, slug, excerpt, content, coverImage, status, featured, categoryId, tagIds, authorId } = body

    if (!title || !content || !authorId) {
      return NextResponse.json(
        { success: false, error: 'Title, content, and authorId are required' },
        { status: 400 }
      )
    }

    const postSlug = slug || generateSlug(title)

    // Check if slug already exists
    const existingPost = await db.post.findUnique({
      where: { slug: postSlug }
    })

    if (existingPost) {
      return NextResponse.json(
        { success: false, error: 'A post with this slug already exists' },
        { status: 400 }
      )
    }

    const post = await db.post.create({
      data: {
        title,
        slug: postSlug,
        excerpt,
        content,
        coverImage,
        status: status || 'DRAFT',
        featured: featured || false,
        authorId,
        categoryId: categoryId || null,
        publishedAt: status === 'PUBLISHED' ? new Date() : null,
        tags: tagIds ? {
          create: tagIds.map((tagId: string) => ({
            tagId
          }))
        } : undefined
      },
      include: {
        author: { select: { id: true, name: true, email: true, avatar: true } },
        category: { select: { id: true, name: true, slug: true, color: true } },
        tags: { include: { tag: { select: { id: true, name: true, slug: true } } } }
      }
    })

    return NextResponse.json({ success: true, data: post })
  } catch (error) {
    console.error('Error creating post:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create post' },
      { status: 500 }
    )
  }
}
