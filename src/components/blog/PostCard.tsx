'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Calendar, MessageCircle, User } from 'lucide-react'
import type { PostWithRelations } from '@/types'
import { formatDate } from '@/lib/blog'
import { PostActions } from './PostActions'
import { AdminBadge } from './AdminBadge'

interface PostCardProps {
  post: PostWithRelations
  featured?: boolean
}

export function PostCard({ post, featured = false }: PostCardProps) {
  const commentCount = post._count?.comments ?? 0

  const categoryColors: Record<string, string> = {
    'Технологии': '#00ff41',
    'Код': '#00ffff',
    'Дизайн': '#ff00ff',
    'AI': '#ffff00',
  }

  const accentColor = post.category ? (categoryColors[post.category.name] || post.category.color) : '#00ff41'

  return (
    <article className={`card-cyber group cursor-pointer ${featured ? 'md:col-span-2' : ''}`}>
      {/* Corner decorations */}
      <div className="corner-deco tl" />
      <div className="corner-deco tr" />
      <div className="corner-deco bl" />
      <div className="corner-deco br" />

      {/* Cover Image - Lazy loaded */}
      {post.coverImage && (
        <Link href={`/post/${post.slug}`} className="block overflow-hidden mb-4 -mx-4 -mt-4 sm:-mx-6 sm:-mt-6">
          <div className={`relative overflow-hidden ${featured ? 'aspect-[21/9]' : 'aspect-video'}`}>
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              className="object-cover transition-transform group-hover:scale-105"
              sizes={featured ? '(max-width: 768px) 100vw, 66vw' : '(max-width: 768px) 100vw, 33vw'}
              loading="lazy"
              quality={85}
              placeholder="blur"
              blurDataURL="data:image/svg+xml;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg)] to-transparent opacity-50" />
          </div>
        </Link>
      )}

      {/* Category & Tags */}
      <div className="flex flex-wrap gap-2 mb-3">
        {post.category && (
          <Link href={`/category/${post.category.slug}`}>
            <span
              className="tag-cyber"
              style={{ borderColor: accentColor, color: accentColor }}
            >
              {post.category.name.toUpperCase()}
            </span>
          </Link>
        )}
        {post.featured && (
          <span className="tag-cyber" style={{ borderColor: '#f59e0b', color: '#f59e0b' }}>
            ★
          </span>
        )}
      </div>

      {/* Title */}
      <Link href={`/post/${post.slug}`}>
        <h2 className={`font-display font-bold group-hover:text-[var(--accent)] transition-colors line-clamp-2 mb-2 ${featured ? 'text-xl md:text-2xl lg:text-3xl' : 'text-lg md:text-xl'}`}>
          {post.title}
        </h2>
      </Link>

      {/* Excerpt */}
      {post.excerpt && (
        <p className="text-[var(--fg-muted)] text-sm line-clamp-2 mb-3">
          {post.excerpt}
        </p>
      )}

      {/* Tags */}
      {post.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {post.tags.slice(0, 3).map(({ tag }) => (
            <Link key={tag.id} href={`/tag/${tag.slug}`}>
              <span className="text-xs text-[var(--fg-muted)] hover:text-[var(--accent)] transition-colors">
                #{tag.name}
              </span>
            </Link>
          ))}
          {post.tags.length > 3 && (
            <span className="text-xs text-[var(--fg-muted)] opacity-70">
              +{post.tags.length - 3}
            </span>
          )}
        </div>
      )}

      {/* Footer - Responsive Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[var(--border)] text-xs text-[var(--fg-muted)]">
        {/* Author Row */}
        <div className="flex items-center gap-2">
          {post.author.avatar ? (
            <Image
              src={post.author.avatar}
              alt={post.author.name ?? 'Автор'}
              width={20}
              height={20}
              className="rounded-full flex-shrink-0"
              loading="lazy"
            />
          ) : (
            <div className="w-5 h-5 rounded-full bg-[var(--accent-glow)] flex items-center justify-center flex-shrink-0">
              <User className="h-2.5 w-2.5 text-[var(--accent)]" />
            </div>
          )}
          <span className="truncate">{post.author.name ?? 'Аноним'}</span>
          {post.author.role && (
            <AdminBadge role={post.author.role} size="sm" />
          )}
        </div>

        {/* Meta Row */}
        <div className="flex items-center gap-3 sm:justify-end flex-wrap">
          {/* Date */}
          {post.publishedAt && (
            <span className="flex items-center gap-1 whitespace-nowrap">
              <Calendar className="h-3 w-3 flex-shrink-0" />
              <span>{formatDate(post.publishedAt)}</span>
            </span>
          )}
          
          {/* Comments - Only show if there are any */}
          {commentCount > 0 && (
            <span className="flex items-center gap-1 whitespace-nowrap">
              <MessageCircle className="h-3 w-3 flex-shrink-0" />
              <span>{commentCount}</span>
            </span>
          )}
        </div>

        {/* Actions Row - Full width on mobile */}
        <div className="sm:col-span-2 flex items-center justify-between sm:justify-end border-t border-[var(--border)] pt-3 sm:border-0 sm:pt-0">
          <PostActions
            postId={post.id}
            initialLikeCount={post.likeCount || 0}
            size="sm"
          />
        </div>
      </div>
    </article>
  )
}
