import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Comments API - GET and POST handlers
// GET /api/comments - Get comments for a post
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const postId = searchParams.get('postId')
    const sessionId = searchParams.get('sessionId')
    const status = searchParams.get('status') || 'APPROVED'

    if (!postId) {
      return NextResponse.json({ error: 'Post ID required' }, { status: 400 })
    }

    // Get comments with nested replies
    const comments = await db.comment.findMany({
      where: {
        postId,
        parentId: null,
        status: status as any,
      },
      include: {
        author: {
          select: { id: true, name: true, avatar: true, role: true }
        },
        replies: {
          where: { status: status as any },
          include: {
            author: { select: { id: true, name: true, avatar: true, role: true } },
            replies: {
              where: { status: status as any },
              include: {
                author: { select: { id: true, name: true, avatar: true, role: true } }
              }
            }
          },
          orderBy: { createdAt: 'asc' }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    // Get liked status for each comment
    let likedComments: string[] = []
    if (sessionId) {
      const likes = await db.commentLike.findMany({
        where: {
          sessionId,
          commentId: { in: comments.map(c => c.id) }
        },
        select: { commentId: true }
      })
      likedComments = likes.map(l => l.commentId)
    }

    // Transform to include liked status
    const transformedComments = comments.map(comment => ({
      ...comment,
      liked: likedComments.includes(comment.id)
    }))

    // Get total count
    const total = await db.comment.count({
      where: { postId, status: 'APPROVED' }
    })

    return NextResponse.json({
      comments: transformedComments,
      total
    })
  } catch (error) {
    console.error('Error fetching comments:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/comments - Create a new comment
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { postId, content, authorName, authorEmail, parentId, sessionId } = body

    if (!postId || !content || !sessionId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Check if comments are enabled
    const settings = await db.setting.findUnique({
      where: { key: 'allowComments' }
    })
    
    if (settings?.value === 'false') {
      return NextResponse.json({ error: 'Comments are disabled' }, { status: 403 })
    }

    // Check for spam (basic rate limiting)
    const recentComments = await db.comment.count({
      where: {
        sessionId,
        createdAt: {
          gte: new Date(Date.now() - 60000) // Last minute
        }
      }
    })

    if (recentComments >= 3) {
      return NextResponse.json({ error: 'Too many comments. Please wait.' }, { status: 429 })
    }

    // Check moderation setting
    const moderationSetting = await db.setting.findUnique({
      where: { key: 'requireModeration' }
    })
    const requireModeration = moderationSetting?.value !== 'false'

    // Generate avatar for guest
    const avatarColors = ['00ff41', '00ffff', 'ff00ff', 'ffff00', 'ff6b6b', '4ecdc4']
    const colorIndex = authorName ? authorName.charCodeAt(0) % avatarColors.length : 0
    const avatarColor = avatarColors[colorIndex]
    const initials = authorName?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?'

    const comment = await db.comment.create({
      data: {
        postId,
        content,
        authorName: authorName || 'Аноним',
        authorEmail,
        authorAvatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(initials || 'A')}&background=${avatarColor}&color=000&size=128&bold=true`,
        sessionId,
        parentId: parentId || null,
        status: requireModeration ? 'PENDING' : 'APPROVED',
      },
      include: {
        author: { select: { id: true, name: true, avatar: true, role: true } }
      }
    })

    return NextResponse.json({
      comment,
      message: requireModeration ? 'Комментарий отправлен на модерацию' : 'Комментарий добавлен'
    })
  } catch (error) {
    console.error('Error creating comment:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
