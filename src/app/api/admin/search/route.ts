import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const query = searchParams.get('q')
  
  if (!query || query.length < 2) {
    return NextResponse.json({ results: [] })
  }
  
  const searchTerm = `%${query.toLowerCase()}%`
  
  try {
    // Search posts
    const posts = await db.post.findMany({
      where: {
        OR: [
          { title: { contains: query, mode: 'insensitive' } },
          { excerpt: { contains: query, mode: 'insensitive' } },
          { content: { contains: query, mode: 'insensitive' } },
        ]
      },
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        createdAt: true,
      },
      take: 5,
    })
    
    // Search categories
    const categories = await db.category.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
        ]
      },
      select: {
        id: true,
        name: true,
        slug: true,
      },
      take: 3,
    })
    
    // Search tags
    const tags = await db.tag.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
        ]
      },
      select: {
        id: true,
        name: true,
        slug: true,
      },
      take: 3,
    })
    
    // Search users
    const users = await db.user.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { email: { contains: query, mode: 'insensitive' } },
        ]
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
      take: 3,
    })
    
    // Search comments
    const comments = await db.comment.findMany({
      where: {
        content: { contains: query, mode: 'insensitive' }
      },
      select: {
        id: true,
        content: true,
        status: true,
        authorName: true,
        post: {
          select: { title: true }
        }
      },
      take: 3,
    })
    
    const results = {
      posts: posts.map(p => ({
        type: 'post',
        id: p.id,
        title: p.title,
        subtitle: p.status === 'PUBLISHED' ? 'Опубликовано' : 'Черновик',
        href: `/admin/posts/${p.id}`,
      })),
      categories: categories.map(c => ({
        type: 'category',
        id: c.id,
        title: c.name,
        subtitle: 'Категория',
        href: `/admin/categories`,
      })),
      tags: tags.map(t => ({
        type: 'tag',
        id: t.id,
        title: t.name,
        subtitle: 'Тег',
        href: `/admin/tags`,
      })),
      users: users.map(u => ({
        type: 'user',
        id: u.id,
        title: u.name || u.email,
        subtitle: u.role,
        href: `/admin/users`,
      })),
      comments: comments.map(c => ({
        type: 'comment',
        id: c.id,
        title: c.content.slice(0, 50) + (c.content.length > 50 ? '...' : ''),
        subtitle: `на "${c.post.title}"`,
        href: `/admin/comments`,
      })),
    }
    
    return NextResponse.json({ results })
  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json({ error: 'Search failed' }, { status: 500 })
  }
}
