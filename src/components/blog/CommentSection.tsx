'use client'

import { useState, useEffect, useCallback } from 'react'
import { MessageCircle, Loader2 } from 'lucide-react'
import { CommentForm } from './CommentForm'
import { CommentItem } from './CommentItem'

interface Comment {
  id: string
  content: string
  authorName: string | null
  authorAvatar: string | null
  authorEmail?: string | null
  sessionId?: string | null
  likeCount: number
  isEdited: boolean
  createdAt: string
  liked?: boolean
  author?: {
    id: string
    name: string | null
    avatar: string | null
  } | null
  replies?: Comment[]
}

interface CommentSectionProps {
  postId: string
}

// Get or create session ID
function getSessionId(): string {
  if (typeof window === 'undefined') return ''
  
  let sessionId = localStorage.getItem('nexus_session_id')
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`
    localStorage.setItem('nexus_session_id', sessionId)
  }
  return sessionId
}

export function CommentSection({ postId }: CommentSectionProps) {
  const [mounted, setMounted] = useState(false)
  const [comments, setComments] = useState<Comment[]>([])
  const [total, setTotal] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [replyTo, setReplyTo] = useState<Comment | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  const fetchComments = useCallback(async () => {
    const sessionId = getSessionId()
    if (!sessionId) return

    try {
      const res = await fetch(`/api/comments?postId=${postId}&sessionId=${sessionId}`)
      if (res.ok) {
        const data = await res.json()
        setComments(data.comments)
        setTotal(data.total)
        setError(null)
      }
    } catch (err) {
      console.error('Error fetching comments:', err)
      setError('Ошибка загрузки комментариев')
    } finally {
      setIsLoading(false)
    }
  }, [postId])

  useEffect(() => {
    if (mounted) {
      fetchComments()
    }
  }, [mounted, fetchComments])

  const handleSubmit = async (content: string, authorName: string, authorEmail: string) => {
    const sessionId = getSessionId()
    if (!sessionId) return

    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId,
          content,
          authorName,
          authorEmail,
          parentId: replyTo?.id || null,
          sessionId
        })
      })

      const data = await res.json()

      if (res.ok) {
        // If moderation is required, show message
        if (data.message && data.message.includes('модерацию')) {
          setError(data.message)
          setTimeout(() => setError(null), 3000)
        } else {
          // Refresh comments
          await fetchComments()
        }
        setReplyTo(null)
      } else {
        setError(data.error || 'Ошибка отправки комментария')
        setTimeout(() => setError(null), 3000)
      }
    } catch (err) {
      console.error('Error submitting comment:', err)
      setError('Ошибка отправки комментария')
      setTimeout(() => setError(null), 3000)
    }
  }

  const handleDelete = async (commentId: string) => {
    const sessionId = getSessionId()
    if (!sessionId) return

    try {
      const res = await fetch(`/api/comments/${commentId}?sessionId=${sessionId}`, {
        method: 'DELETE'
      })

      if (res.ok) {
        await fetchComments()
      }
    } catch (err) {
      console.error('Error deleting comment:', err)
    }
  }

  const handleLike = async (commentId: string) => {
    const sessionId = getSessionId()
    if (!sessionId) return

    try {
      await fetch(`/api/comments/${commentId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId })
      })

      // Refresh to get updated counts
      await fetchComments()
    } catch (err) {
      console.error('Error liking comment:', err)
    }
  }

  // Placeholder while mounting
  if (!mounted) {
    return (
      <div className="border-t border-[var(--border)] pt-8">
        <div className="flex items-center gap-2 text-[var(--fg-muted)]">
          <MessageCircle className="h-5 w-5" />
          <span>Загрузка комментариев...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="border-t border-[var(--border)] pt-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <MessageCircle className="h-6 w-6 text-[var(--accent)]" />
        <h3 className="font-display text-xl font-bold">
          <span className="text-[var(--accent)]">{'//'}</span> Комментарии
        </h3>
        <span className="text-sm text-[var(--fg-muted)] bg-[var(--bg-secondary)] px-2 py-0.5 rounded">
          {total}
        </span>
      </div>

      {/* Error message */}
      {error && (
        <div className="mb-4 p-3 bg-[var(--accent)]/10 border border-[var(--accent)] rounded text-sm text-[var(--accent)]">
          {error}
        </div>
      )}

      {/* Comment form */}
      <CommentForm
        onSubmit={handleSubmit}
        replyTo={replyTo}
        onCancelReply={() => setReplyTo(null)}
      />

      {/* Comments list */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12 text-[var(--fg-muted)]">
          <Loader2 className="h-6 w-6 animate-spin mr-2" />
          Загрузка...
        </div>
      ) : comments.length === 0 ? (
        <div className="text-center py-12 text-[var(--fg-muted)]">
          <MessageCircle className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p className="text-lg mb-1">Пока нет комментариев</p>
          <p className="text-sm">Станьте первым, кто оставит комментарий!</p>
        </div>
      ) : (
        <div className="space-y-4 mt-8">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              sessionId={getSessionId()}
              onReply={setReplyTo}
              onDelete={handleDelete}
              onLike={handleLike}
              depth={0}
            />
          ))}
        </div>
      )}
    </div>
  )
}
