import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// POST - Toggle like on comment
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: commentId } = await params
    const body = await request.json()
    const { sessionId } = body

    if (!sessionId) {
      return NextResponse.json({ error: 'Session ID required' }, { status: 400 })
    }

    // Check if already liked
    const existingLike = await db.commentLike.findUnique({
      where: {
        commentId_sessionId: {
          commentId,
          sessionId
        }
      }
    })

    if (existingLike) {
      // Remove like
      await db.commentLike.delete({
        where: { id: existingLike.id }
      })
      
      // Decrement like count
      await db.comment.update({
        where: { id: commentId },
        data: { likeCount: { decrement: 1 } }
      })

      const comment = await db.comment.findUnique({ 
        where: { id: commentId }, 
        select: { likeCount: true } 
      })
      return NextResponse.json({ liked: false, likeCount: comment?.likeCount || 0 })
    } else {
      // Add like
      await db.commentLike.create({
        data: { commentId, sessionId }
      })
      
      // Increment like count
      await db.comment.update({
        where: { id: commentId },
        data: { likeCount: { increment: 1 } }
      })

      const comment = await db.comment.findUnique({ 
        where: { id: commentId }, 
        select: { likeCount: true } 
      })
      return NextResponse.json({ liked: true, likeCount: comment?.likeCount || 1 })
    }
  } catch (error) {
    console.error('Error toggling comment like:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// GET - Check if liked and get count
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: commentId } = await params
    const sessionId = request.nextUrl.searchParams.get('sessionId')

    const comment = await db.comment.findUnique({
      where: { id: commentId },
      select: { likeCount: true }
    })

    let liked = false
    if (sessionId) {
      const existingLike = await db.commentLike.findUnique({
        where: {
          commentId_sessionId: {
            commentId,
            sessionId
          }
        }
      })
      liked = !!existingLike
    }

    return NextResponse.json({
      liked,
      likeCount: comment?.likeCount || 0
    })
  } catch (error) {
    console.error('Error getting comment like status:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
