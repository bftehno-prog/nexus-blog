'use client'

import { useState, useEffect } from 'react'
import { Heart } from 'lucide-react'

interface LikeButtonProps {
  postId: string
  initialLiked?: boolean
  initialCount?: number
  sessionId: string
  size?: 'sm' | 'md'
}

export function LikeButton({
  postId,
  initialLiked = false,
  initialCount = 0,
  sessionId,
  size = 'sm'
}: LikeButtonProps) {
  const [liked, setLiked] = useState(initialLiked)
  const [count, setCount] = useState(initialCount)
  const [isLoading, setIsLoading] = useState(false)

  // Fetch current state on mount
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch(`/api/posts/${postId}/like?sessionId=${sessionId}`)
        if (res.ok) {
          const data = await res.json()
          setLiked(data.liked)
          setCount(data.likeCount)
        }
      } catch (error) {
        console.error('Error fetching like status:', error)
      }
    }

    fetchStatus()
  }, [postId, sessionId])

  const handleToggle = async () => {
    if (isLoading) return
    setIsLoading(true)

    try {
      const res = await fetch(`/api/posts/${postId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId })
      })

      if (res.ok) {
        const data = await res.json()
        setLiked(data.liked)
        setCount(data.likeCount)
      }
    } catch (error) {
      console.error('Error toggling like:', error)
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
        liked
          ? 'text-red-500'
          : 'text-[var(--fg-muted)] hover:text-red-400'
      }`}
      aria-label={liked ? 'Убрать лайк' : 'Поставить лайк'}
    >
      <Heart
        className={`${iconSize} transition-all duration-300 ${liked ? 'fill-red-500 scale-110' : ''}`}
      />
      <span>{count}</span>
    </button>
  )
}
