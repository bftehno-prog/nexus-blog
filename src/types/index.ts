import { Post, User, Category, Tag, Comment, Setting, Media } from '@prisma/client'

// Post with relations
export interface PostWithRelations extends Post {
  author: Pick<User, 'id' | 'name' | 'email' | 'avatar' | 'role'>
  category?: Pick<Category, 'id' | 'name' | 'slug' | 'color'> | null
  tags: Array<{ tag: Pick<Tag, 'id' | 'name' | 'slug'> }>
  _count?: {
    comments: number
  }
}

// User display info
export interface UserDisplay {
  id: string
  name: string | null
  email: string
  avatar: string | null
  role: 'ADMIN' | 'EDITOR' | 'AUTHOR'
}

// Category with post count
export interface CategoryWithCount extends Category {
  _count: {
    posts: number
  }
}

// Tag with post count
export interface TagWithCount extends Tag {
  _count: {
    posts: number
  }
}

// Comment with relations
export interface CommentWithRelations extends Comment {
  author?: Pick<User, 'id' | 'name' | 'avatar' | 'role'> | null
  replies?: CommentWithRelations[]
}

// Blog settings
export interface BlogSettings {
  siteName: string
  siteDescription: string
  siteUrl: string
  logo: string
  footerText: string
  socialLinks: {
    twitter?: string
    facebook?: string
    instagram?: string
    github?: string
    linkedin?: string
  }
  postsPerPage: number
  allowComments: boolean
  requireModeration: boolean
  // Subscription settings
  subscription: {
    enabled: boolean
    showInFooter: boolean
    showEmailForm: boolean
    showTelegram: boolean
    showSubstack: boolean
    telegramChannel: string
    telegramBot: string
    substackUrl: string
    emailSubject: string
    welcomeMessage: string
  }
}

// Dashboard stats
export interface DashboardStats {
  totalPosts: number
  publishedPosts: number
  draftPosts: number
  totalComments: number
  pendingComments: number
  totalViews: number
  totalCategories: number
  totalTags: number
}

// Pagination
export interface PaginationInfo {
  page: number
  perPage: number
  totalPages: number
  totalItems: number
  hasNext: boolean
  hasPrev: boolean
}

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// Post form data
export interface PostFormData {
  title: string
  slug: string
  excerpt: string
  content: string
  coverImage: string
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED' | 'ARCHIVED'
  featured: boolean
  categoryId: string
  tagIds: string[]
  publishedAt: string
  seo: {
    metaTitle: string
    metaDescription: string
    metaKeywords: string
    ogImage: string
  }
}
