import { db } from './db'
import type { BlogSettings } from '@/types'

// Get or create session ID for anonymous users
export function getSessionId(): string {
  if (typeof window === 'undefined') return ''
  
  let sessionId = localStorage.getItem('artnext_session_id')
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`
    localStorage.setItem('artnext_session_id', sessionId)
  }
  return sessionId
}

const DEFAULT_SETTINGS: BlogSettings = {
  siteName: 'ArtNext',
  siteDescription: 'Киберпанк блог о технологиях и цифровом будущем',
  siteUrl: '',
  logo: '',
  footerText: '© 2024 ArtNext. Все права защищены.',
  socialLinks: {},
  postsPerPage: 10,
  allowComments: true,
  requireModeration: true,
  subscription: {
    enabled: true,
    showInFooter: true,
    showEmailForm: true,
    showTelegram: true,
    showSubstack: false,
    telegramChannel: '',
    telegramBot: '',
    substackUrl: '',
    emailSubject: 'Новая статья на ArtNext',
    welcomeMessage: 'Спасибо за подписку! Вы будете получать уведомления о новых статьях.'
  }
}

export async function getBlogSettings(): Promise<BlogSettings> {
  try {
    const settings = await db.setting.findMany()
    
    if (settings.length === 0) {
      // Initialize default settings
      const defaultSettings = Object.entries(DEFAULT_SETTINGS).flatMap(([key, value]) => {
        if (typeof value === 'object') {
          return {
            key,
            value: JSON.stringify(value),
            type: 'json'
          }
        }
        return {
          key,
          value: String(value),
          type: typeof value
        }
      })
      
      await db.setting.createMany({ data: defaultSettings })
      return DEFAULT_SETTINGS
    }

    const settingsMap = settings.reduce((acc, setting) => {
      let value: string | number | boolean | object = setting.value
      
      if (setting.type === 'json') {
        value = JSON.parse(setting.value)
      } else if (setting.type === 'number') {
        value = Number(setting.value)
      } else if (setting.type === 'boolean') {
        value = setting.value === 'true'
      }
      
      acc[setting.key] = value
      return acc
    }, {} as Record<string, unknown>)

    return { ...DEFAULT_SETTINGS, ...settingsMap } as BlogSettings
  } catch (error) {
    console.error('Error loading settings:', error)
    return DEFAULT_SETTINGS
  }
}

export async function updateBlogSetting(key: string, value: unknown): Promise<void> {
  const type = typeof value === 'object' ? 'json' : typeof value
  const stringValue = type === 'json' ? JSON.stringify(value) : String(value)
  
  await db.setting.upsert({
    where: { key },
    update: { value: stringValue, type },
    create: { key, value: stringValue, type }
  })
}

// Generate slug from title
export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\u0400-\u04FF]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 100)
}

// Format date for display (DD.MM format)
export function formatDate(date: Date | string): string {
  const d = new Date(date)
  const day = String(d.getDate()).padStart(2, '0')
  const month = String(d.getMonth() + 1).padStart(2, '0')
  return `${day}.${month}`
}

// Calculate reading time
export function calculateReadingTime(content: string): number {
  const wordsPerMinute = 200
  const words = content.trim().split(/\s+/).length
  return Math.ceil(words / wordsPerMinute)
}

// Truncate text
export function truncate(text: string, length: number): string {
  if (text.length <= length) return text
  return text.slice(0, length).trim() + '...'
}

// Get all published posts with pagination
export async function getPublishedPosts(page = 1, perPage = 10) {
  const skip = (page - 1) * perPage
  
  const [posts, total] = await Promise.all([
    db.post.findMany({
      where: { status: 'PUBLISHED' },
      include: {
        author: { select: { id: true, name: true, email: true, avatar: true, role: true } },
        category: { select: { id: true, name: true, slug: true, color: true } },
        tags: { include: { tag: { select: { id: true, name: true, slug: true } } } },
        _count: { select: { comments: { where: { status: 'APPROVED' } } } }
      },
      orderBy: { publishedAt: 'desc' },
      skip,
      take: perPage
    }),
    db.post.count({ where: { status: 'PUBLISHED' } })
  ])

  return {
    posts,
    pagination: {
      page,
      perPage,
      totalItems: total,
      totalPages: Math.ceil(total / perPage),
      hasNext: skip + perPage < total,
      hasPrev: page > 1
    }
  }
}

// Get single post by slug
export async function getPostBySlug(slug: string) {
  const post = await db.post.findUnique({
    where: { slug },
    include: {
      author: { select: { id: true, name: true, email: true, avatar: true, bio: true, role: true } },
      category: { select: { id: true, name: true, slug: true, color: true } },
      tags: { include: { tag: { select: { id: true, name: true, slug: true } } } },
      seo: true
    }
  })

  if (post) {
    // Increment view count
    await db.post.update({
      where: { id: post.id },
      data: { viewCount: { increment: 1 } }
    })
  }

  return post
}

// Get categories with post count
export async function getCategories() {
  return db.category.findMany({
    include: { _count: { select: { posts: { where: { status: 'PUBLISHED' } } } } },
    orderBy: { name: 'asc' }
  })
}

// Get tags with post count
export async function getTags() {
  const tags = await db.tag.findMany({
    include: {
      posts: {
        where: {
          post: { status: 'PUBLISHED' }
        }
      }
    },
    orderBy: {
      name: 'asc'
    }
  })

  // Transform to include post count
  return tags.map(tag => ({
    id: tag.id,
    name: tag.name,
    slug: tag.slug,
    type: tag.type,
    color: tag.color,
    description: tag.description,
    createdAt: tag.createdAt,
    updatedAt: tag.updatedAt,
    _count: { posts: tag.posts.length }
  }))
}

// Get featured posts
export async function getFeaturedPosts(limit = 3) {
  return db.post.findMany({
    where: { status: 'PUBLISHED', featured: true },
    include: {
      author: { select: { id: true, name: true, avatar: true, role: true } },
      category: { select: { id: true, name: true, slug: true, color: true } }
    },
    orderBy: { publishedAt: 'desc' },
    take: limit
  })
}

// Get recent posts
export async function getRecentPosts(limit = 5) {
  return db.post.findMany({
    where: { status: 'PUBLISHED' },
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      coverImage: true,
      publishedAt: true,
      category: { select: { name: true, slug: true, color: true } }
    },
    orderBy: { publishedAt: 'desc' },
    take: limit
  })
}

// Get approved comments for a post
export async function getPostComments(postId: string) {
  return db.comment.findMany({
    where: { postId, status: 'APPROVED', parentId: null },
    include: {
      author: { select: { id: true, name: true, avatar: true, role: true } },
      replies: {
        where: { status: 'APPROVED' },
        include: { author: { select: { id: true, name: true, avatar: true, role: true } } }
      }
    },
    orderBy: { createdAt: 'desc' }
  })
}
