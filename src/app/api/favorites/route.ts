import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Get all favorites for a session
export async function GET(request: NextRequest) {
  try {
    const sessionId = request.nextUrl.searchParams.get('sessionId')

    if (!sessionId) {
      return NextResponse.json({ posts: [] })
    }

    const favorites = await db.postFavorite.findMany({
      where: { sessionId },
      include: {
        post: {
          include: {
            category: {
              select: { id: true, name: true, slug: true, color: true }
            },
            tags: {
              include: {
                tag: { select: { id: true, name: true, slug: true } }
              }
            },
            author: {
              select: { id: true, name: true }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    const posts = favorites.map(f => ({
      ...f.post,
      createdAt: f.post.createdAt.toISOString(),
      publishedAt: f.post.publishedAt?.toISOString(),
      favoritedAt: f.createdAt.toISOString()
    }))

    return NextResponse.json({ posts })
  } catch (error) {
    console.error('Error getting favorites:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
