import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// API route for handling post likes - toggle and status check
// POST - Toggle like (add/remove)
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

    // Check if already liked
    const existingLike = await db.postLike.findUnique({
      where: {
        postId_sessionId: {
          postId,
          sessionId
        }
      }
    })

    if (existingLike) {
      // Remove like
      await db.postLike.delete({
        where: { id: existingLike.id }
      })
      
      // Decrement like count
      await db.post.update({
        where: { id: postId },
        data: { likeCount: { decrement: 1 } }
      })

      const post = await db.post.findUnique({ where: { id: postId }, select: { likeCount: true } })
      return NextResponse.json({ liked: false, likeCount: post?.likeCount || 0 })
    } else {
      // Add like
      await db.postLike.create({
        data: { postId, sessionId }
      })
      
      // Increment like count
      await db.post.update({
        where: { id: postId },
        data: { likeCount: { increment: 1 } }
      })

      const post = await db.post.findUnique({ where: { id: postId }, select: { likeCount: true } })
      return NextResponse.json({ liked: true, likeCount: post?.likeCount || 1 })
    }
  } catch (error) {
    console.error('Error toggling like:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// GET - Check if liked and get count
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: postId } = await params
    const sessionId = request.nextUrl.searchParams.get('sessionId')

    const post = await db.post.findUnique({
      where: { id: postId },
      select: { likeCount: true }
    })

    let liked = false
    if (sessionId) {
      const existingLike = await db.postLike.findUnique({
        where: {
          postId_sessionId: {
            postId,
            sessionId
          }
        }
      })
      liked = !!existingLike
    }

    return NextResponse.json({
      liked,
      likeCount: post?.likeCount || 0
    })
  } catch (error) {
    console.error('Error getting like status:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
