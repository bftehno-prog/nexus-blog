import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// PUT /api/admin/comments/bulk - Bulk update comments status
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { ids, status } = body

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { error: 'No comment IDs provided' },
        { status: 400 }
      )
    }

    if (!['PENDING', 'APPROVED', 'SPAM', 'TRASH'].includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status' },
        { status: 400 }
      )
    }

    const result = await db.comment.updateMany({
      where: {
        id: { in: ids }
      },
      data: { status }
    })

    return NextResponse.json({
      success: true,
      updated: result.count
    })
  } catch (error) {
    console.error('Error bulk updating comments:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
