import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { randomBytes } from 'crypto'

// Generate a new access code (admin only)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, service = 'photo-editor-pro', maxUses = 1, expiresInDays } = body

    // Generate a random code
    const code = randomBytes(8).toString('hex').toUpperCase()

    // Calculate expiration date if provided
    let expiresAt: Date | null = null
    if (expiresInDays && expiresInDays > 0) {
      expiresAt = new Date()
      expiresAt.setDate(expiresAt.getDate() + expiresInDays)
    }

    const accessCode = await db.accessCode.create({
      data: {
        code,
        email: email || null,
        service,
        maxUses,
        expiresAt,
      },
    })

    return NextResponse.json({
      success: true,
      accessCode: {
        id: accessCode.id,
        code: accessCode.code,
        email: accessCode.email,
        service: accessCode.service,
        maxUses: accessCode.maxUses,
        expiresAt: accessCode.expiresAt,
        createdAt: accessCode.createdAt,
      },
    })
  } catch (error) {
    console.error('Error creating access code:', error)
    return NextResponse.json(
      { error: 'Ошибка при создании кода доступа' },
      { status: 500 }
    )
  }
}

// Get all access codes (admin only)
export async function GET() {
  try {
    const accessCodes = await db.accessCode.findMany({
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({
      accessCodes: accessCodes.map(ac => ({
        id: ac.id,
        code: ac.code,
        email: ac.email,
        service: ac.service,
        maxUses: ac.maxUses,
        usedCount: ac.usedCount,
        expiresAt: ac.expiresAt,
        createdAt: ac.createdAt,
        isActive: ac.isActive,
      })),
    })
  } catch (error) {
    console.error('Error fetching access codes:', error)
    return NextResponse.json(
      { error: 'Ошибка при получении кодов доступа' },
      { status: 500 }
    )
  }
}

// Update an access code (admin only)
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, isActive } = body

    if (!id) {
      return NextResponse.json(
        { error: 'ID кода не указан' },
        { status: 400 }
      )
    }

    const updateData: { isActive?: boolean } = {}
    if (typeof isActive === 'boolean') {
      updateData.isActive = isActive
    }

    const accessCode = await db.accessCode.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json({
      success: true,
      accessCode: {
        id: accessCode.id,
        code: accessCode.code,
        isActive: accessCode.isActive,
      },
    })
  } catch (error) {
    console.error('Error updating access code:', error)
    return NextResponse.json(
      { error: 'Ошибка при обновлении кода доступа' },
      { status: 500 }
    )
  }
}

// Delete an access code (admin only)
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'ID кода не указан' },
        { status: 400 }
      )
    }

    await db.accessCode.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting access code:', error)
    return NextResponse.json(
      { error: 'Ошибка при удалении кода доступа' },
      { status: 500 }
    )
  }
}
