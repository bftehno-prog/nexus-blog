'use client'

import { useState, useEffect } from 'react'
import { Heart, Bookmark, Eye } from 'lucide-react'

interface PostActionsProps {
  postId: string
  initialLikeCount?: number
  initialViewCount?: number
  size?: 'sm' | 'md' | 'lg'
  showLabels?: boolean
  layout?: 'horizontal' | 'vertical'
}

// Generate or get session ID
function getSessionId(): string {
  if (typeof window === 'undefined') return ''
  
  let sessionId = localStorage.getItem('nexus_session_id')
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`
    localStorage.setItem('nexus_session_id', sessionId)
  }
  return sessionId
}

export function PostActions({
  postId,
  initialLikeCount = 0,
  initialViewCount = 0,
  size = 'sm',
  showLabels = false,
  layout = 'horizontal'
}: PostActionsProps) {
  const [mounted, setMounted] = useState(false)
  const [sessionId, setSessionId] = useState('')
  const [liked, setLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(initialLikeCount)
  const [favorited, setFavorited] = useState(false)
  const [isLoadingLike, setIsLoadingLike] = useState(false)
  const [isLoadingFav, setIsLoadingFav] = useState(false)

  useEffect(() => {
    const id = getSessionId()
    setSessionId(id)
    setMounted(true)
  }, [])

  // Fetch like/favorite status once mounted
  useEffect(() => {
    if (!mounted || !sessionId) return

    const fetchStatus = async () => {
      try {
        const [likeRes, favRes] = await Promise.all([
          fetch(`/api/posts/${postId}/like?sessionId=${sessionId}`),
          fetch(`/api/posts/${postId}/favorite?sessionId=${sessionId}`)
        ])

        if (likeRes.ok) {
          const data = await likeRes.json()
          setLiked(data.liked)
          setLikeCount(data.likeCount)
        }

        if (favRes.ok) {
          const data = await favRes.json()
          setFavorited(data.favorited)
        }
      } catch (error) {
        console.error('Error fetching post status:', error)
      }
    }

    fetchStatus()
  }, [mounted, sessionId, postId])

  const handleToggleLike = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (isLoadingLike || !sessionId) return
    setIsLoadingLike(true)

    try {
      const res = await fetch(`/api/posts/${postId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId })
      })

      if (res.ok) {
        const data = await res.json()
        setLiked(data.liked)
        setLikeCount(data.likeCount)
      }
    } catch (error) {
      console.error('Error toggling like:', error)
    } finally {
      setIsLoadingLike(false)
    }
  }

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (isLoadingFav || !sessionId) return
    setIsLoadingFav(true)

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
      setIsLoadingFav(false)
    }
  }

  const iconSize = size === 'sm' ? 'w-4 h-4' : size === 'md' ? 'w-5 h-5' : 'w-6 h-6'
  const textSize = size === 'sm' ? 'text-xs' : size === 'md' ? 'text-sm' : 'text-base'
  const gap = size === 'lg' ? 'gap-3' : 'gap-2'

  const containerClass = layout === 'horizontal' 
    ? `flex items-center ${gap}` 
    : `flex flex-col ${gap}`

  // Don't render buttons until mounted (prevents hydration mismatch)
  if (!mounted) {
    return (
      <div className={containerClass}>
        <button className={`flex items-center gap-1 ${textSize} text-[var(--fg-muted)]`} disabled>
          <Heart className={iconSize} />
          {showLabels && <span>Лайк</span>}
          <span>{likeCount}</span>
        </button>
        <button className={`flex items-center gap-1 ${textSize} text-[var(--fg-muted)]`} disabled>
          <Bookmark className={iconSize} />
          {showLabels && <span>Избранное</span>}
        </button>
      </div>
    )
  }

  return (
    <div className={containerClass}>
      {/* Like Button */}
      <button
        onClick={handleToggleLike}
        disabled={isLoadingLike}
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
        {showLabels && <span>{liked ? ' liked' : 'Лайк'}</span>}
        <span className="ml-1">{likeCount}</span>
      </button>

      {/* Favorite Button */}
      <button
        onClick={handleToggleFavorite}
        disabled={isLoadingFav}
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
        {showLabels && (
          <span>{favorited ? 'В избранном' : 'В избранное'}</span>
        )}
      </button>

      {/* View Count (optional display) */}
      {initialViewCount > 0 && (
        <span className={`flex items-center gap-1 ${textSize} text-[var(--fg-muted)]`}>
          <Eye className={iconSize} />
          {initialViewCount}
        </span>
      )}
    </div>
  )
}
