import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { writeFile, mkdir } from 'fs/promises'
import { existsSync } from 'fs'
import path from 'path'

// Ensure admin user exists
async function ensureAdminUser() {
  let user = await db.user.findUnique({
    where: { email: 'admin@nexus.local' }
  })
  
  if (!user) {
    user = await db.user.create({
      data: {
        email: 'admin@nexus.local',
        name: 'Админ',
        role: 'ADMIN',
      }
    })
  }
  
  return user.id
}

// GET /api/media - Get all media files
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1')
    const perPage = parseInt(searchParams.get('perPage') || '20')
    const type = searchParams.get('type')

    const skip = (page - 1) * perPage

    const where: Record<string, unknown> = {}
    
    if (type === 'image') {
      where.mimeType = { startsWith: 'image/' }
    }

    const [media, total] = await Promise.all([
      db.media.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: perPage,
        include: {
          uploader: { select: { id: true, name: true, email: true } }
        }
      }),
      db.media.count({ where })
    ])

    return NextResponse.json({
      success: true,
      data: {
        media,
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
    console.error('Error fetching media:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch media' },
      { status: 500 }
    )
  }
}

// POST /api/media - Upload a new media file
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    const alt = formData.get('alt') as string | null

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No file provided' },
        { status: 400 }
      )
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { success: false, error: 'Invalid file type. Only images are allowed.' },
        { status: 400 }
      )
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      return NextResponse.json(
        { success: false, error: 'File too large. Maximum size is 10MB.' },
        { status: 400 }
      )
    }

    // Ensure admin user exists
    const uploaderId = await ensureAdminUser()

    // Generate unique filename
    const timestamp = Date.now()
    const randomStr = Math.random().toString(36).substring(2, 8)
    const ext = file.name.split('.').pop() || 'jpg'
    const filename = `${timestamp}-${randomStr}.${ext}`

    // Ensure upload directory exists
    const uploadDir = path.join(process.cwd(), 'public', 'uploads')
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true })
    }

    // Write file
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const filePath = path.join(uploadDir, filename)
    await writeFile(filePath, buffer)

    // Create public URL
    const url = `/uploads/${filename}`

    // Save to database
    const media = await db.media.create({
      data: {
        filename,
        originalName: file.name,
        mimeType: file.type,
        size: file.size,
        url,
        alt: alt || file.name,
        uploaderId
      },
      include: {
        uploader: { select: { id: true, name: true, email: true } }
      }
    })

    return NextResponse.json({ success: true, data: media })
  } catch (error) {
    console.error('Error uploading media:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to upload media' },
      { status: 500 }
    )
  }
}
