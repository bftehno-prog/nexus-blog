import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/stats - Get dashboard statistics
export async function GET() {
  try {
    const [
      totalPosts,
      publishedPosts,
      draftPosts,
      totalComments,
      pendingComments,
      totalViews,
      totalCategories,
      totalTags
    ] = await Promise.all([
      db.post.count(),
      db.post.count({ where: { status: 'PUBLISHED' } }),
      db.post.count({ where: { status: 'DRAFT' } }),
      db.comment.count(),
      db.comment.count({ where: { status: 'PENDING' } }),
      db.post.aggregate({
        _sum: { viewCount: true }
      }),
      db.category.count(),
      db.tag.count()
    ])

    return NextResponse.json({
      success: true,
      data: {
        totalPosts,
        publishedPosts,
        draftPosts,
        totalComments,
        pendingComments,
        totalViews: totalViews._sum.viewCount || 0,
        totalCategories,
        totalTags
      }
    })
  } catch (error) {
    console.error('Error fetching stats:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch statistics' },
      { status: 500 }
    )
  }
}
