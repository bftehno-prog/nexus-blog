import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import bcrypt from 'bcryptjs'

// Create user account for existing client
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { clientId, password } = body

    if (!clientId || !password) {
      return NextResponse.json(
        { error: 'ID клиента и пароль обязательны' },
        { status: 400 }
      )
    }

    // Get client data
    const client = await db.photoClient.findUnique({
      where: { id: clientId }
    })

    if (!client) {
      return NextResponse.json(
        { error: 'Клиент не найден' },
        { status: 404 }
      )
    }

    // Check if user already exists with this email
    const existingUser = await db.user.findUnique({
      where: { email: client.email }
    })

    if (existingUser) {
      // Link existing user to client
      await db.photoClient.update({
        where: { id: clientId },
        data: { userId: existingUser.id }
      })
      
      return NextResponse.json({
        message: 'Существующий аккаунт привязан к клиенту',
        user: {
          id: existingUser.id,
          email: existingUser.email,
          name: existingUser.name
        }
      })
    }

    // Create new user
    const hashedPassword = await bcrypt.hash(password, 10)
    
    const user = await db.user.create({
      data: {
        email: client.email,
        password: hashedPassword,
        name: client.name,
        role: 'CLIENT'
      }
    })

    // Link client to user
    await db.photoClient.update({
      where: { id: clientId },
      data: { userId: user.id }
    })

    return NextResponse.json({
      message: 'Аккаунт создан и привязан к клиенту',
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      }
    })
  } catch (error) {
    console.error('Create user for client error:', error)
    return NextResponse.json(
      { error: 'Ошибка создания аккаунта' },
      { status: 500 }
    )
  }
}
