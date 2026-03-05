import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// POST /api/subscribe - Public subscription endpoint
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, name } = body

    if (!email) {
      return NextResponse.json(
        { success: false, error: 'Email обязателен' },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Некорректный email' },
        { status: 400 }
      )
    }

    // Check if already exists
    const existing = await db.subscriber.findUnique({
      where: { email }
    })

    if (existing) {
      if (!existing.active) {
        // Reactivate subscription
        await db.subscriber.update({
          where: { email },
          data: { active: true, name: name || existing.name }
        })
        return NextResponse.json({ 
          success: true, 
          message: 'Подписка успешно восстановлена!' 
        })
      }
      return NextResponse.json(
        { success: false, error: 'Вы уже подписаны!' },
        { status: 400 }
      )
    }

    // Create new subscriber
    await db.subscriber.create({
      data: {
        email,
        name: name || null,
        source: 'website'
      }
    })

    return NextResponse.json({ 
      success: true, 
      message: 'Спасибо за подписку!' 
    })
  } catch (error) {
    console.error('Error subscribing:', error)
    return NextResponse.json(
      { success: false, error: 'Ошибка при подписке' },
      { status: 500 }
    )
  }
}

// DELETE /api/subscribe - Unsubscribe
export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json()
    const { email } = body

    if (!email) {
      return NextResponse.json(
        { success: false, error: 'Email is required' },
        { status: 400 }
      )
    }

    const subscriber = await db.subscriber.findUnique({
      where: { email }
    })

    if (!subscriber) {
      return NextResponse.json(
        { success: false, error: 'Subscriber not found' },
        { status: 404 }
      )
    }

    // Mark as inactive instead of deleting
    await db.subscriber.update({
      where: { email },
      data: { active: false }
    })

    return NextResponse.json({ 
      success: true, 
      message: 'Unsubscribed successfully' 
    })
  } catch (error) {
    console.error('Error unsubscribing:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to unsubscribe' },
      { status: 500 }
    )
  }
}
