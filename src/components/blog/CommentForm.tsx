'use client'

import { useState } from 'react'
import { Send, X, Reply, Loader2 } from 'lucide-react'

interface CommentFormProps {
  onSubmit: (content: string, authorName: string, authorEmail: string) => Promise<void>
  replyTo?: {
    id: string
    authorName: string | null
  } | null
  onCancelReply?: () => void
}

export function CommentForm({ onSubmit, replyTo, onCancelReply }: CommentFormProps) {
  const [content, setContent] = useState('')
  const [authorName, setAuthorName] = useState('')
  const [authorEmail, setAuthorEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)

  // Load saved author info
  useState(() => {
    if (typeof window !== 'undefined') {
      const savedName = localStorage.getItem('nexus_comment_author_name')
      const savedEmail = localStorage.getItem('nexus_comment_author_email')
      if (savedName) setAuthorName(savedName)
      if (savedEmail) setAuthorEmail(savedEmail)
    }
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!content.trim()) return
    
    setIsLoading(true)
    
    // Save author info
    if (typeof window !== 'undefined') {
      if (authorName) localStorage.setItem('nexus_comment_author_name', authorName)
      if (authorEmail) localStorage.setItem('nexus_comment_author_email', authorEmail)
    }
    
    await onSubmit(content, authorName, authorEmail)
    
    setContent('')
    setIsLoading(false)
  }

  return (
    <div className="relative">
      {/* Reply indicator */}
      {replyTo && (
        <div className="flex items-center gap-2 mb-3 p-2 bg-[var(--accent)]/10 border border-[var(--accent)]/30 rounded text-sm">
          <Reply className="h-4 w-4 text-[var(--accent)]" />
          <span className="text-[var(--fg-muted)]">Ответ на комментарий</span>
          <span className="text-[var(--accent)] font-medium">{replyTo.authorName || 'Аноним'}</span>
          <button
            onClick={onCancelReply}
            className="ml-auto p-1 hover:bg-[var(--accent)]/20 rounded transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="relative">
        {/* Main input area */}
        <div className={`card-cyber transition-all ${isExpanded ? 'p-4' : ''}`}>
          {/* Corner decorations */}
          <div className="corner-deco tl" />
          <div className="corner-deco tr" />
          <div className="corner-deco bl" />
          <div className="corner-deco br" />

          {/* Author info (expanded) */}
          {isExpanded && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
              <input
                type="text"
                placeholder="Ваше имя"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="input-cyber text-sm"
              />
              <input
                type="email"
                placeholder="Email (необязательно)"
                value={authorEmail}
                onChange={(e) => setAuthorEmail(e.target.value)}
                className="input-cyber text-sm"
              />
            </div>
          )}

          {/* Comment textarea */}
          <div className="relative">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onFocus={() => setIsExpanded(true)}
              placeholder={isExpanded ? "Напишите ваш комментарий..." : "Написать комментарий..."}
              rows={isExpanded ? 4 : 1}
              className={`w-full bg-transparent border-none outline-none resize-none text-[var(--fg)] placeholder-[var(--fg-muted)] ${
                isExpanded ? 'min-h-[100px]' : 'min-h-[40px] cursor-pointer'
              }`}
            />
          </div>

          {/* Actions (expanded) */}
          {isExpanded && (
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-[var(--border)]">
              <div className="text-xs text-[var(--fg-muted)]">
                <span>Markdown поддерживается</span>
                <span className="mx-2">•</span>
                <span>Ctrl+Enter для отправки</span>
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsExpanded(false)
                    setContent('')
                  }}
                  className="px-3 py-1.5 text-sm text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  disabled={isLoading || !content.trim()}
                  className="btn-cyber flex items-center gap-2 px-4 py-1.5 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  Отправить
                </button>
              </div>
            </div>
          )}
        </div>
      </form>

      {/* Keyboard shortcut hint */}
      {isExpanded && (
        <div className="absolute -bottom-6 left-0 text-xs text-[var(--fg-muted)] opacity-0 group-focus-within:opacity-100 transition-opacity">
        </div>
      )}
    </div>
  )
}
