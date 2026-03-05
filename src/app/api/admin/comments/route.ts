import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/admin/comments - Get all comments for moderation
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status') || undefined
    const page = parseInt(searchParams.get('page') || '1')
    const perPage = parseInt(searchParams.get('perPage') || '20')

    const where: any = {}
    if (status && status !== 'ALL') {
      where.status = status
    }

    const skip = (page - 1) * perPage

    const [comments, total] = await Promise.all([
      db.comment.findMany({
        where,
        include: {
          post: { select: { id: true, title: true, slug: true } },
          author: { select: { id: true, name: true, avatar: true } }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: perPage
      }),
      db.comment.count({ where })
    ])

    // Get counts by status
    const counts = await db.comment.groupBy({
      by: ['status'],
      _count: true
    })

    const statusCounts = {
      ALL: total,
      PENDING: counts.find(c => c.status === 'PENDING')?._count || 0,
      APPROVED: counts.find(c => c.status === 'APPROVED')?._count || 0,
      SPAM: counts.find(c => c.status === 'SPAM')?._count || 0,
      TRASH: counts.find(c => c.status === 'TRASH')?._count || 0,
    }

    return NextResponse.json({
      comments,
      pagination: {
        page,
        perPage,
        total,
        totalPages: Math.ceil(total / perPage),
        hasNext: skip + perPage < total,
        hasPrev: page > 1
      },
      statusCounts
    })
  } catch (error) {
    console.error('Error fetching admin comments:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
