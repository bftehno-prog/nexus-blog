import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

// Create PrismaClient directly in this file to ensure models are loaded
const prisma = new PrismaClient()

// CRM API Route for Photographer CRM

// GET - Fetch all data or specific type
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type') || 'all'
  const id = searchParams.get('id')

  try {
    if (type === 'clients') {
      if (id) {
        const client = await prisma.photoClient.findUnique({
          where: { id },
          include: {
            shoots: { orderBy: { shootDate: 'desc' } },
            payments: { 
              orderBy: { createdAt: 'desc' },
              include: { shoot: { select: { title: true } } }
            }
          }
        })
        return NextResponse.json({ client })
      }
      
      // Filter by email for dashboard
      const email = searchParams.get('email')
      if (email) {
        const clients = await prisma.photoClient.findMany({
          where: { email },
          include: {
            _count: { select: { shoots: true, payments: true } },
            user: { select: { name: true, email: true } }
          }
        })
        return NextResponse.json({ clients })
      }
      
      const clients = await prisma.photoClient.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          _count: { select: { shoots: true, payments: true } },
          user: { select: { name: true, email: true } }
        }
      })
      return NextResponse.json({ clients })
    }
    
    if (type === 'shoots') {
      if (id) {
        const shoot = await prisma.photoShoot.findUnique({
          where: { id },
          include: { client: true, payments: true }
        })
        return NextResponse.json({ shoot })
      }
      
      const status = searchParams.get('status')
      const from = searchParams.get('from')
      const to = searchParams.get('to')
      
      const where: Record<string, unknown> = {}
      if (status) where.status = status
      if (from || to) {
        where.shootDate = {}
        if (from) where.shootDate.gte = new Date(from)
        if (to) where.shootDate.lte = new Date(to)
      }
      
      const shoots = await prisma.photoShoot.findMany({
        where,
        orderBy: { shootDate: 'asc' },
        include: { client: true }
      })
      return NextResponse.json({ shoots })
    }
    
    if (type === 'payments') {
      const payments = await prisma.payment.findMany({
        orderBy: { createdAt: 'desc' },
        include: { client: true, shoot: true }
      })
      return NextResponse.json({ payments })
    }
    
    if (type === 'stats') {
      const [totalClients, activeClients, upcomingShoots, totalRevenue, pendingPayments] = await Promise.all([
        prisma.photoClient.count(),
        prisma.photoClient.count({ where: { status: 'ACTIVE' } }),
        prisma.photoShoot.count({ 
          where: { 
            status: { in: ['SCHEDULED', 'CONFIRMED'] },
            shootDate: { gte: new Date() }
          } 
        }),
        prisma.payment.aggregate({
          where: { status: 'PAID' },
          _sum: { amount: true }
        }),
        prisma.payment.aggregate({
          where: { status: 'PENDING' },
          _sum: { amount: true }
        })
      ])
      
      // Shoots by type
      const shootsByType = await prisma.photoShoot.groupBy({
        by: ['shootType'],
        _count: true
      })
      
      // Monthly revenue
      const now = new Date()
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
      const monthlyRevenue = await prisma.payment.aggregate({
        where: { 
          status: 'PAID',
          paidAt: { gte: startOfMonth }
        },
        _sum: { amount: true }
      })
      
      return NextResponse.json({
        stats: {
          totalClients,
          activeClients,
          upcomingShoots,
          totalRevenue: totalRevenue._sum.amount || 0,
          pendingPayments: pendingPayments._sum.amount || 0,
          monthlyRevenue: monthlyRevenue._sum.amount || 0,
          shootsByType
        }
      })
    }
    
    // Default: return all data
    const [clients, shoots, payments] = await Promise.all([
      prisma.photoClient.findMany({
        orderBy: { createdAt: 'desc' },
        include: { 
          _count: { select: { shoots: true, payments: true } },
          user: { select: { name: true, email: true } }
        }
      }),
      prisma.photoShoot.findMany({
        orderBy: { shootDate: 'desc' },
        include: { client: true }
      }),
      prisma.payment.findMany({
        orderBy: { createdAt: 'desc' },
        include: { client: true, shoot: true }
      })
    ])
    
    return NextResponse.json({ clients, shoots, payments })
  } catch (error) {
    console.error('CRM GET error:', error)
    return NextResponse.json({ error: 'Ошибка получения данных' }, { status: 500 })
  }
}

// POST - Create new record
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, data } = body
    
    if (type === 'client') {
      const client = await prisma.photoClient.create({
        data: {
          name: data.name,
          email: data.email,
          phone: data.phone || null,
          instagram: data.instagram || null,
          telegram: data.telegram || null,
          notes: data.notes || null,
          source: data.source || null,
          status: data.status || 'LEAD'
        }
      })
      return NextResponse.json({ client, message: 'Клиент создан' })
    }
    
    if (type === 'shoot') {
      const shoot = await prisma.photoShoot.create({
        data: {
          title: data.title,
          description: data.description || null,
          location: data.location || null,
          shootDate: new Date(data.shootDate),
          duration: data.duration || 60,
          shootType: data.shootType || 'PORTRAIT',
          status: data.status || 'INQUIRY',
          price: data.price || 0,
          deposit: data.deposit || 0,
          notes: data.notes || null,
          clientId: data.clientId
        },
        include: { client: true }
      })
      
      // Update client status to ACTIVE if they have a scheduled shoot
      await prisma.photoClient.update({
        where: { id: data.clientId },
        data: { status: 'ACTIVE' }
      })
      
      return NextResponse.json({ shoot, message: 'Съёмка создана' })
    }
    
    if (type === 'payment') {
      const payment = await prisma.payment.create({
        data: {
          amount: data.amount,
          type: data.type || 'DEPOSIT',
          status: data.status || 'PENDING',
          method: data.method || null,
          notes: data.notes || null,
          paidAt: data.paidAt ? new Date(data.paidAt) : null,
          clientId: data.clientId,
          shootId: data.shootId || null
        },
        include: { client: true, shoot: true }
      })
      return NextResponse.json({ payment, message: 'Платёж создан' })
    }
    
    return NextResponse.json({ error: 'Неверный тип данных' }, { status: 400 })
  } catch (error) {
    console.error('CRM POST error:', error)
    return NextResponse.json({ error: 'Ошибка создания записи' }, { status: 500 })
  }
}

// PUT - Update record
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, id, data } = body
    
    if (type === 'client') {
      const client = await prisma.photoClient.update({
        where: { id },
        data: {
          name: data.name,
          email: data.email,
          phone: data.phone || null,
          instagram: data.instagram || null,
          telegram: data.telegram || null,
          notes: data.notes || null,
          source: data.source || null,
          status: data.status
        }
      })
      return NextResponse.json({ client, message: 'Клиент обновлён' })
    }
    
    if (type === 'shoot') {
      const shoot = await prisma.photoShoot.update({
        where: { id },
        data: {
          title: data.title,
          description: data.description || null,
          location: data.location || null,
          shootDate: new Date(data.shootDate),
          duration: data.duration,
          shootType: data.shootType,
          status: data.status,
          price: data.price,
          deposit: data.deposit,
          notes: data.notes || null,
          galleryUrl: data.galleryUrl || null,
          photosCount: data.photosCount,
          deliveredAt: data.deliveredAt ? new Date(data.deliveredAt) : null
        },
        include: { client: true }
      })
      return NextResponse.json({ shoot, message: 'Съёмка обновлена' })
    }
    
    if (type === 'payment') {
      const payment = await prisma.payment.update({
        where: { id },
        data: {
          amount: data.amount,
          type: data.type,
          status: data.status,
          method: data.method || null,
          notes: data.notes || null,
          paidAt: data.paidAt ? new Date(data.paidAt) : null
        },
        include: { client: true, shoot: true }
      })
      return NextResponse.json({ payment, message: 'Платёж обновлён' })
    }
    
    return NextResponse.json({ error: 'Неверный тип данных' }, { status: 400 })
  } catch (error) {
    console.error('CRM PUT error:', error)
    return NextResponse.json({ error: 'Ошибка обновления записи' }, { status: 500 })
  }
}

// DELETE - Remove record
export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type')
  const id = searchParams.get('id')

  if (!type || !id) {
    return NextResponse.json({ error: 'Не указан тип или ID' }, { status: 400 })
  }

  try {
    if (type === 'client') {
      await prisma.photoClient.delete({ where: { id } })
      return NextResponse.json({ message: 'Клиент удалён' })
    }
    
    if (type === 'shoot') {
      await prisma.photoShoot.delete({ where: { id } })
      return NextResponse.json({ message: 'Съёмка удалена' })
    }
    
    if (type === 'payment') {
      await prisma.payment.delete({ where: { id } })
      return NextResponse.json({ message: 'Платёж удалён' })
    }
    
    return NextResponse.json({ error: 'Неверный тип данных' }, { status: 400 })
  } catch (error) {
    console.error('CRM DELETE error:', error)
    return NextResponse.json({ error: 'Ошибка удаления записи' }, { status: 500 })
  }
}
