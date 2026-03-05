'use client'

import { useState } from 'react'
import { Heart, Reply, MoreHorizontal, Trash2, Edit2, Clock, Check } from 'lucide-react'
import Image from 'next/image'
import { AdminBadge } from './AdminBadge'

interface Comment {
  id: string
  content: string
  authorName: string | null
  authorAvatar: string | null
  sessionId?: string | null
  likeCount: number
  isEdited: boolean
  createdAt: string
  liked?: boolean
  author?: {
    id: string
    name: string | null
    avatar: string | null
    role?: 'ADMIN' | 'EDITOR' | 'AUTHOR'
  } | null
  replies?: Comment[]
}

interface CommentItemProps {
  comment: Comment
  sessionId: string
  onReply: (comment: Comment) => void
  onDelete: (id: string) => void
  onLike: (id: string) => void
  depth: number
}

function formatTimeAgo(date: string | Date): string {
  const now = new Date()
  const then = new Date(date)
  const seconds = Math.floor((now.getTime() - then.getTime()) / 1000)

  if (seconds < 60) return 'только что'
  if (seconds < 3600) return `${Math.floor(seconds / 60)} мин назад`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} ч назад`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} дн назад`
  
  return then.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
}

export function CommentItem({
  comment,
  sessionId,
  onReply,
  onDelete,
  onLike,
  depth
}: CommentItemProps) {
  const [showMenu, setShowMenu] = useState(false)
  const [isLiking, setIsLiking] = useState(false)
  
  const isOwner = comment.sessionId === sessionId
  const canReply = depth < 3 // Max 3 levels of nesting
  const avatar = comment.authorAvatar || comment.author?.avatar
  const authorName = comment.author?.name || comment.authorName || 'Аноним'

  const handleLike = async () => {
    if (isLiking) return
    setIsLiking(true)
    await onLike(comment.id)
    setIsLiking(false)
  }

  // Check if within edit window (5 minutes)
  const canEdit = isOwner && 
    (Date.now() - new Date(comment.createdAt).getTime()) < 5 * 60 * 1000

  return (
    <div className={`relative ${depth > 0 ? 'ml-6 pl-4 border-l-2 border-[var(--border)]' : ''}`}>
      <div className="group relative bg-[var(--bg-secondary)]/50 rounded-lg p-4 hover:bg-[var(--bg-secondary)]/70 transition-colors">
        {/* Author info */}
        <div className="flex items-start gap-3">
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            {avatar ? (
              <Image
                src={avatar}
                alt={authorName}
                width={40}
                height={40}
                className="rounded-full border-2 border-[var(--accent)]/30"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--accent)] to-[var(--accent-glow)] flex items-center justify-center text-[var(--bg)] font-bold text-sm">
                {authorName.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Header */}
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="font-medium text-[var(--fg)]">{authorName}</span>
              {comment.author?.role && comment.author.role !== 'AUTHOR' && (
                <AdminBadge role={comment.author.role} size="sm" />
              )}
              {comment.author?.id && !comment.author?.role && (
                <span className="text-xs bg-[var(--accent)]/20 text-[var(--accent)] px-1.5 py-0.5 rounded">
                  Автор
                </span>
              )}
              <span className="text-xs text-[var(--fg-muted)] flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatTimeAgo(comment.createdAt)}
              </span>
              {comment.isEdited && (
                <span className="text-xs text-[var(--fg-muted)] flex items-center gap-1">
                  <Edit2 className="h-3 w-3" />
                  изменён
                </span>
              )}
            </div>

            {/* Comment text */}
            <div className="text-[var(--fg-muted)] text-sm leading-relaxed whitespace-pre-wrap break-words">
              {comment.content}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-4 mt-3">
              {/* Like button */}
              <button
                onClick={handleLike}
                disabled={isLiking}
                className={`flex items-center gap-1 text-xs transition-colors ${
                  comment.liked
                    ? 'text-red-500'
                    : 'text-[var(--fg-muted)] hover:text-red-400'
                }`}
              >
                <Heart
                  className={`h-4 w-4 transition-transform ${
                    comment.liked ? 'fill-red-500 scale-110' : ''
                  }`}
                />
                <span>{comment.likeCount > 0 ? comment.likeCount : ''}</span>
              </button>

              {/* Reply button */}
              {canReply && (
                <button
                  onClick={() => onReply(comment)}
                  className="flex items-center gap-1 text-xs text-[var(--fg-muted)] hover:text-[var(--accent)] transition-colors"
                >
                  <Reply className="h-4 w-4" />
                  <span>Ответить</span>
                </button>
              )}

              {/* More options (for owner) */}
              {(canEdit || isOwner) && (
                <div className="relative ml-auto">
                  <button
                    onClick={() => setShowMenu(!showMenu)}
                    className="p-1 text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </button>

                  {showMenu && (
                    <>
                      <div 
                        className="fixed inset-0 z-10" 
                        onClick={() => setShowMenu(false)} 
                      />
                      <div className="absolute right-0 top-full mt-1 z-20 bg-[var(--bg)] border border-[var(--border)] rounded-lg shadow-lg py-1 min-w-[120px]">
                        {canEdit && (
                          <button
                            className="w-full px-3 py-2 text-left text-sm text-[var(--fg-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--fg)] flex items-center gap-2"
                            onClick={() => {
                              // Edit functionality would go here
                              setShowMenu(false)
                            }}
                          >
                            <Edit2 className="h-4 w-4" />
                            Изменить
                          </button>
                        )}
                        {isOwner && (
                          <button
                            className="w-full px-3 py-2 text-left text-sm text-red-500 hover:bg-red-500/10 flex items-center gap-2"
                            onClick={() => {
                              onDelete(comment.id)
                              setShowMenu(false)
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                            Удалить
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Nested replies */}
      {comment.replies && comment.replies.length > 0 && (
        <div className="mt-3 space-y-3">
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              sessionId={sessionId}
              onReply={onReply}
              onDelete={onDelete}
              onLike={onLike}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  )
}
