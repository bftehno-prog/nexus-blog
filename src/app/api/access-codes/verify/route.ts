import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Verify an access code
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { code, service = 'photo-editor-pro' } = body

    if (!code) {
      return NextResponse.json(
        { valid: false, error: 'Код не указан' },
        { status: 400 }
      )
    }

    const accessCode = await db.accessCode.findUnique({
      where: { code: code.toUpperCase() },
    })

    if (!accessCode) {
      return NextResponse.json(
        { valid: false, error: 'Неверный код доступа' },
        { status: 401 }
      )
    }

    // Check if code is active
    if (!accessCode.isActive) {
      return NextResponse.json(
        { valid: false, error: 'Код деактивирован' },
        { status: 403 }
      )
    }

    // Check service match
    if (accessCode.service !== service) {
      return NextResponse.json(
        { valid: false, error: 'Код не подходит для этого сервиса' },
        { status: 403 }
      )
    }

    // Check expiration
    if (accessCode.expiresAt && new Date() > accessCode.expiresAt) {
      return NextResponse.json(
        { valid: false, error: 'Срок действия кода истек' },
        { status: 403 }
      )
    }

    // Check usage limit
    if (accessCode.maxUses > 0 && accessCode.usedCount >= accessCode.maxUses) {
      return NextResponse.json(
        { valid: false, error: 'Код уже использован максимальное количество раз' },
        { status: 403 }
      )
    }

    // Increment usage count
    await db.accessCode.update({
      where: { id: accessCode.id },
      data: { usedCount: { increment: 1 } },
    })

    return NextResponse.json({
      valid: true,
      message: 'Доступ разрешен',
      remainingUses: accessCode.maxUses > 0 
        ? accessCode.maxUses - accessCode.usedCount - 1 
        : null,
    })
  } catch (error) {
    console.error('Error verifying access code:', error)
    return NextResponse.json(
      { valid: false, error: 'Ошибка при проверке кода' },
      { status: 500 }
    )
  }
}
