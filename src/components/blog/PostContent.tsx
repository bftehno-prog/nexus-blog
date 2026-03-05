'use client'

import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { Eye, Calendar, User, Tag, ArrowLeft, MessageCircle, Copy, Check, ZoomIn } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { useState } from 'react'
import type { PostWithRelations } from '@/types'
import { formatDate } from '@/lib/blog'
import { PostActions } from './PostActions'
import { CommentSection } from './CommentSection'
import { AdminBadge } from './AdminBadge'

interface PostContentProps {
  post: PostWithRelations & {
    author: { bio?: string | null; role?: 'ADMIN' | 'EDITOR' | 'AUTHOR' }
  }
}

// Code block with copy button
function CodeBlock({ 
  language, 
  children 
}: { 
  language: string
  children: string 
}) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(children)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  return (
    <div className="relative group my-6">
      {/* Language badge */}
      <div className="absolute top-3 left-3 z-10">
        <span className="text-xs font-mono text-gray-400 bg-gray-800/80 px-2 py-1 rounded">
          {language.toUpperCase()}
        </span>
      </div>
      
      {/* Copy button */}
      <button
        onClick={handleCopy}
        className="absolute top-3 right-3 z-10 p-2 rounded-lg bg-gray-800/80 text-gray-400 hover:text-[var(--accent)] hover:bg-gray-700/80 transition-all opacity-0 group-hover:opacity-100"
        title={copied ? 'Скопировано!' : 'Копировать код'}
      >
        {copied ? (
          <Check className="h-4 w-4 text-green-400" />
        ) : (
          <Copy className="h-4 w-4" />
        )}
      </button>
      
      <SyntaxHighlighter
        style={oneDark}
        language={language}
        PreTag="div"
        className="rounded-lg !mt-0 !pt-10"
      >
        {children}
      </SyntaxHighlighter>
    </div>
  )
}

// Image with zoom modal
function ImageWithZoom({ src, alt }: { src: string; alt?: string }) {
  const [isZoomed, setIsZoomed] = useState(false)

  if (!src) return null

  return (
    <>
      <figure className="my-8 relative group">
        <div 
          className="relative overflow-hidden rounded-lg border border-[var(--border)] cursor-zoom-in"
          onClick={() => setIsZoomed(true)}
        >
          <img 
            src={src} 
            alt={alt || ''} 
            className="mx-auto max-w-full h-auto transition-transform group-hover:scale-[1.02]" 
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
            <ZoomIn className="h-8 w-8 text-white drop-shadow-lg" />
          </div>
        </div>
        {alt && (
          <figcaption className="text-center text-sm text-[var(--fg-muted)] mt-2 italic">
            {alt}
          </figcaption>
        )}
      </figure>

      {/* Zoom Modal */}
      {isZoomed && (
        <div 
          className="fixed inset-0 z-[9999] bg-black/90 flex items-center justify-center p-4 cursor-zoom-out"
          onClick={() => setIsZoomed(false)}
        >
          <button 
            className="absolute top-4 right-4 text-white/70 hover:text-white p-2"
            onClick={() => setIsZoomed(false)}
          >
            <span className="sr-only">Закрыть</span>
            <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <img 
            src={src} 
            alt={alt || ''} 
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  )
}

export function PostContent({ post }: PostContentProps) {
  const commentCount = post._count?.comments ?? 0

  const categoryColors: Record<string, string> = {
    'Технологии': '#00ff41',
    'Код': '#00ffff',
    'Дизайн': '#ff00ff',
    'AI': '#ffff00',
  }

  const accentColor = post.category ? (categoryColors[post.category.name] || post.category.color) : '#00ff41'

  return (
    <article className="max-w-4xl mx-auto">
      {/* Back button */}
      <Link href="/" className="inline-flex items-center gap-2 text-[var(--fg-muted)] hover:text-[var(--accent)] transition-colors mb-6 group">
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
        <span className="text-sm uppercase tracking-wider">Назад к записям</span>
      </Link>

      {/* Main Card */}
      <div className="card-cyber">
        {/* Corner decorations */}
        <div className="corner-deco tl" />
        <div className="corner-deco tr" />
        <div className="corner-deco bl" />
        <div className="corner-deco br" />

        {/* Cover Image */}
        {post.coverImage && (
          <div className="block overflow-hidden mb-6 -mx-6 -mt-6">
            <div className="relative aspect-video overflow-hidden">
              <Image
                src={post.coverImage}
                alt={post.title}
                fill
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg)] to-transparent opacity-50" />
            </div>
          </div>
        )}

        {/* Category & Tags */}
        <div className="flex flex-wrap gap-2 mb-4">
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
              ★ ИЗБРАННОЕ
            </span>
          )}
        </div>

        {/* Title */}
        <h1 className="font-display text-2xl md:text-3xl lg:text-4xl font-bold mb-4 leading-tight">
          {post.title}
        </h1>

        {/* Excerpt */}
        {post.excerpt && (
          <p className="text-[var(--fg-muted)] text-sm md:text-base mb-6">
            {post.excerpt}
          </p>
        )}

        {/* Meta Info */}
        <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--fg-muted)] mb-6 pb-6 border-b border-[var(--border)]">
          {/* Author */}
          <div className="flex items-center gap-2">
            {post.author.avatar ? (
              <Image
                src={post.author.avatar}
                alt={post.author.name ?? 'Автор'}
                width={32}
                height={32}
                className="rounded-full"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-[var(--accent-glow)] flex items-center justify-center">
                <User className="h-4 w-4 text-[var(--accent)]" />
              </div>
            )}
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-medium text-[var(--fg)] text-sm">{post.author.name ?? 'Аноним'}</span>
                {post.author.role && (
                  <AdminBadge role={post.author.role} size="sm" showLabel />
                )}
              </div>
              {post.author.bio && (
                <span className="text-xs text-[var(--fg-muted)] line-clamp-1">{post.author.bio}</span>
              )}
            </div>
          </div>

          <span className="hidden sm:block w-px h-6 bg-[var(--border)]" />

          {post.publishedAt && (
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(post.publishedAt)}
            </span>
          )}

          <span className="flex items-center gap-1">
            <Eye className="h-3.5 w-3.5" />
            {post.viewCount} просм.
          </span>

          {commentCount > 0 && (
            <span className="flex items-center gap-1">
              <MessageCircle className="h-3.5 w-3.5" />
              {commentCount}
            </span>
          )}
        </div>

        {/* Content */}
        <div className="prose-cyber mb-6">
          <ReactMarkdown
            components={{
              code({ className, children, ...props }) {
                const match = /language-(\w+)/.exec(className || '')
                const isInline = !match
                const codeContent = String(children).replace(/\n$/, '')

                if (!isInline && match) {
                  return (
                    <CodeBlock language={match[1]}>
                      {codeContent}
                    </CodeBlock>
                  )
                }

                return (
                  <code className="bg-black/50 px-1.5 py-0.5 rounded text-sm text-[var(--accent)]" {...props}>
                    {children}
                  </code>
                )
              },
              img({ src, alt }) {
                return <ImageWithZoom src={src || ''} alt={alt || ''} />
              },
              a({ href, children }) {
                if (!href) return <>{children}</>
                if (href.startsWith('/')) {
                  return <Link href={href} className="text-[var(--accent)] hover:underline">{children}</Link>
                }
                return <a href={href} target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] hover:underline">{children}</a>
              },
              h1: ({ children }) => <h1 className="font-display text-3xl font-bold mt-8 mb-4 text-[var(--fg)]">{children}</h1>,
              h2: ({ children }) => <h2 className="font-display text-2xl font-bold mt-6 mb-3 text-[var(--fg)]">{children}</h2>,
              h3: ({ children }) => <h3 className="font-display text-xl font-bold mt-4 mb-2 text-[var(--fg)]">{children}</h3>,
              p: ({ children }) => <p className="text-[var(--fg-muted)] mb-4">{children}</p>,
              ul: ({ children }) => <ul className="list-disc list-inside text-[var(--fg-muted)] mb-4 space-y-1">{children}</ul>,
              ol: ({ children }) => <ol className="list-decimal list-inside text-[var(--fg-muted)] mb-4 space-y-1">{children}</ol>,
              blockquote: ({ children }) => <blockquote className="border-l-3 border-[var(--accent)] pl-4 italic text-[var(--fg-muted)] my-4">{children}</blockquote>,
            }}
          >
            {post.content}
          </ReactMarkdown>
        </div>

        {/* Tags */}
        {post.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <Tag className="h-4 w-4 text-[var(--fg-muted)]" />
            {post.tags.map(({ tag }) => (
              <Link key={tag.id} href={`/tag/${tag.slug}`}>
                <span className="tag-cyber">#{tag.name}</span>
              </Link>
            ))}
          </div>
        )}

        {/* Footer with Actions */}
        <div className="flex items-center justify-between text-xs text-[var(--fg-muted)] pt-4 border-t border-[var(--border)]">
          {/* Like & Favorite */}
          <PostActions
            postId={post.id}
            initialLikeCount={post.likeCount || 0}
            initialViewCount={post.viewCount}
            size="md"
            showLabels={true}
          />
        </div>
      </div>

      {/* Comments - Outside the main card for better visibility */}
      <div className="card-cyber mt-6">
        <div className="corner-deco tl" />
        <div className="corner-deco tr" />
        <div className="corner-deco bl" />
        <div className="corner-deco br" />
        <CommentSection postId={post.id} />
      </div>
    </article>
  )
}
