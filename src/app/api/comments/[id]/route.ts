import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/comments/[id] - Get single comment
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const sessionId = request.nextUrl.searchParams.get('sessionId')

    const comment = await db.comment.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, name: true, avatar: true } },
        likes: sessionId ? { where: { sessionId } } : false
      }
    })

    if (!comment) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 })
    }

    return NextResponse.json({
      ...comment,
      liked: sessionId ? (comment.likes as any)?.length > 0 : false,
      likes: undefined
    })
  } catch (error) {
    console.error('Error fetching comment:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT /api/comments/[id] - Update comment
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { content, sessionId } = body

    if (!sessionId) {
      return NextResponse.json({ error: 'Session ID required' }, { status: 400 })
    }

    // Check if user owns the comment
    const existing = await db.comment.findUnique({
      where: { id }
    })

    if (!existing) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 })
    }

    if (existing.sessionId !== sessionId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Check if within edit window (5 minutes)
    const editWindow = 5 * 60 * 1000 // 5 minutes
    if (Date.now() - existing.createdAt.getTime() > editWindow) {
      return NextResponse.json({ error: 'Edit time expired' }, { status: 400 })
    }

    const comment = await db.comment.update({
      where: { id },
      data: {
        content,
        isEdited: true,
        status: 'APPROVED' // Re-approve after edit
      }
    })

    return NextResponse.json({ comment })
  } catch (error) {
    console.error('Error updating comment:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/comments/[id] - Delete comment
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const sessionId = request.nextUrl.searchParams.get('sessionId')

    if (!sessionId) {
      return NextResponse.json({ error: 'Session ID required' }, { status: 400 })
    }

    // Check if user owns the comment
    const existing = await db.comment.findUnique({
      where: { id }
    })

    if (!existing) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 })
    }

    if (existing.sessionId !== sessionId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Delete comment and its likes
    await db.commentLike.deleteMany({
      where: { commentId: id }
    })

    await db.comment.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting comment:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
