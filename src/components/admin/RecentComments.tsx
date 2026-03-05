'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { MessageCircle, ExternalLink, Check, X, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface RecentComment {
  id: string
  content: string
  authorName: string | null
  status: string
  createdAt: string
  post: {
    title: string
    slug: string
  }
}

export function RecentComments() {
  const [comments, setComments] = useState<RecentComment[]>([])
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    async function fetchComments() {
      try {
        const res = await fetch('/api/admin/comments?perPage=5')
        if (res.ok) {
          const data = await res.json()
          setComments(data.comments || [])
        }
      } catch (error) {
        console.error('Error fetching comments:', error)
      } finally {
        setLoading(false)
      }
    }
    
    fetchComments()
  }, [])
  
  const handleModerate = async (id: string, approve: boolean) => {
    try {
      const res = await fetch(`/api/admin/comments/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: approve ? 'APPROVED' : 'SPAM' })
      })
      
      if (res.ok) {
        setComments(prev => prev.filter(c => c.id !== id))
      }
    } catch (error) {
      console.error('Error moderating comment:', error)
    }
  }
  
  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-20 bg-[var(--bg-secondary)] rounded animate-pulse" />
        ))}
      </div>
    )
  }
  
  if (comments.length === 0) {
    return (
      <div className="text-center py-8 text-[var(--fg-muted)]">
        <MessageCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
        <p>Нет новых комментариев</p>
      </div>
    )
  }
  
  return (
    <div className="space-y-3">
      {comments.map((comment) => (
        <div
          key={comment.id}
          className="p-3 rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)]"
        >
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-medium text-sm truncate">
                {comment.authorName || 'Гость'}
              </span>
              <Badge
                variant="outline"
                className={comment.status === 'PENDING' 
                  ? 'border-yellow-500 text-yellow-500' 
                  : comment.status === 'APPROVED'
                  ? 'border-green-500 text-green-500'
                  : 'border-red-500 text-red-500'
                }
              >
                {comment.status === 'PENDING' ? 'Ожидает' : comment.status === 'APPROVED' ? 'Одобрен' : 'Спам'}
              </Badge>
            </div>
            <span className="text-xs text-[var(--fg-muted)] whitespace-nowrap flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {new Date(comment.createdAt).toLocaleDateString('ru-RU')}
            </span>
          </div>
          
          <p className="text-sm text-[var(--fg-muted)] line-clamp-2 mb-2">
            {comment.content}
          </p>
          
          <div className="flex items-center justify-between">
            <Link
              href={`/post/${comment.post.slug}`}
              target="_blank"
              className="text-xs text-[var(--accent)] hover:underline flex items-center gap-1"
            >
              {comment.post.title}
              <ExternalLink className="h-3 w-3" />
            </Link>
            
            {comment.status === 'PENDING' && (
              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 w-7 p-0 text-green-500 hover:bg-green-500/10"
                  onClick={() => handleModerate(comment.id, true)}
                >
                  <Check className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 w-7 p-0 text-red-500 hover:bg-red-500/10"
                  onClick={() => handleModerate(comment.id, false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
