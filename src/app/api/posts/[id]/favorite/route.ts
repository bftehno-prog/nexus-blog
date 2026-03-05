import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// POST - Toggle favorite (add/remove)
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: postId } = await params
    const body = await request.json()
    const { sessionId } = body

    if (!sessionId) {
      return NextResponse.json({ error: 'Session ID required' }, { status: 400 })
    }

    // Check if already favorited
    const existingFavorite = await db.postFavorite.findUnique({
      where: {
        postId_sessionId: {
          postId,
          sessionId
        }
      }
    })

    if (existingFavorite) {
      // Remove favorite
      await db.postFavorite.delete({
        where: { id: existingFavorite.id }
      })

      return NextResponse.json({ favorited: false })
    } else {
      // Add favorite
      await db.postFavorite.create({
        data: { postId, sessionId }
      })

      return NextResponse.json({ favorited: true })
    }
  } catch (error) {
    console.error('Error toggling favorite:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// GET - Check if favorited
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: postId } = await params
    const sessionId = request.nextUrl.searchParams.get('sessionId')

    let favorited = false
    if (sessionId) {
      const existingFavorite = await db.postFavorite.findUnique({
        where: {
          postId_sessionId: {
            postId,
            sessionId
          }
        }
      })
      favorited = !!existingFavorite
    }

    return NextResponse.json({ favorited })
  } catch (error) {
    console.error('Error getting favorite status:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
