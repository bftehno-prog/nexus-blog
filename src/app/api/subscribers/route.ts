import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/subscribers - Get all subscribers
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1')
    const perPage = parseInt(searchParams.get('perPage') || '20')
    const search = searchParams.get('search')
    const active = searchParams.get('active')

    const skip = (page - 1) * perPage

    const where: Record<string, unknown> = {}
    
    if (search) {
      where.OR = [
        { email: { contains: search } },
        { name: { contains: search } }
      ]
    }
    
    if (active !== null && active !== undefined) {
      where.active = active === 'true'
    }

    const [subscribers, total] = await Promise.all([
      db.subscriber.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: perPage
      }),
      db.subscriber.count({ where })
    ])

    return NextResponse.json({
      success: true,
      data: {
        subscribers,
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
    console.error('Error fetching subscribers:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch subscribers' },
      { status: 500 }
    )
  }
}

// POST /api/subscribers - Add a new subscriber (admin)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, name, source } = body

    if (!email) {
      return NextResponse.json(
        { success: false, error: 'Email is required' },
        { status: 400 }
      )
    }

    // Check if already exists
    const existing = await db.subscriber.findUnique({
      where: { email }
    })

    if (existing) {
      if (!existing.active) {
        // Reactivate
        const updated = await db.subscriber.update({
          where: { email },
          data: { active: true, name: name || existing.name }
        })
        return NextResponse.json({ success: true, data: updated })
      }
      return NextResponse.json(
        { success: false, error: 'Already subscribed' },
        { status: 400 }
      )
    }

    const subscriber = await db.subscriber.create({
      data: {
        email,
        name,
        source: source || 'admin'
      }
    })

    return NextResponse.json({ success: true, data: subscriber })
  } catch (error) {
    console.error('Error creating subscriber:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create subscriber' },
      { status: 500 }
    )
  }
}
