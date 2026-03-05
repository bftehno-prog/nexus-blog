'use client'

import { useState, useEffect } from 'react'
import { Bookmark } from 'lucide-react'

interface FavoriteButtonProps {
  postId: string
  initialFavorited?: boolean
  sessionId: string
  size?: 'sm' | 'md'
  showLabel?: boolean
}

export function FavoriteButton({
  postId,
  initialFavorited = false,
  sessionId,
  size = 'sm',
  showLabel = false
}: FavoriteButtonProps) {
  const [favorited, setFavorited] = useState(initialFavorited)
  const [isLoading, setIsLoading] = useState(false)

  // Fetch current state on mount
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch(`/api/posts/${postId}/favorite?sessionId=${sessionId}`)
        if (res.ok) {
          const data = await res.json()
          setFavorited(data.favorited)
        }
      } catch (error) {
        console.error('Error fetching favorite status:', error)
      }
    }

    fetchStatus()
  }, [postId, sessionId])

  const handleToggle = async () => {
    if (isLoading) return
    setIsLoading(true)

    try {
      const res = await fetch(`/api/posts/${postId}/favorite`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId })
      })

      if (res.ok) {
        const data = await res.json()
        setFavorited(data.favorited)
      }
    } catch (error) {
      console.error('Error toggling favorite:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const iconSize = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'
  const textSize = size === 'sm' ? 'text-xs' : 'text-sm'

  return (
    <button
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        handleToggle()
      }}
      disabled={isLoading}
      className={`flex items-center gap-1 transition-all duration-300 ${textSize} ${
        favorited
          ? 'text-[var(--accent)]'
          : 'text-[var(--fg-muted)] hover:text-[var(--accent)]'
      }`}
      aria-label={favorited ? 'Убрать из избранного' : 'Добавить в избранное'}
    >
      <Bookmark
        className={`${iconSize} transition-all duration-300 ${favorited ? 'fill-[var(--accent)] scale-110' : ''}`}
      />
      {showLabel && (
        <span>{favorited ? 'В избранном' : 'В избранное'}</span>
      )}
    </button>
  )
}
