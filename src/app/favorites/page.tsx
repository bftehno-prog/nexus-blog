'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Bookmark, ArrowLeft } from 'lucide-react'
import { Header } from '@/components/blog/Header'
import { Footer } from '@/components/blog/Footer'
import { PostCard } from '@/components/blog/PostCard'
import { ScrollReveal } from '@/components/effects/ScrollReveal'
import { getBlogSettings, getCategories } from '@/lib/blog'

interface FavoritePost {
  id: string
  title: string
  slug: string
  excerpt: string | null
  coverImage: string | null
  likeCount: number
  publishedAt: string | null
  category: {
    id: string
    name: string
    slug: string
    color: string
  } | null
  author: {
    id: string
    name: string | null
  }
  tags: Array<{
    tag: {
      id: string
      name: string
      slug: string
    }
  }>
  _count?: { comments: number }
  favoritedAt: string
  content: string
}

// Get or create session ID
function getSessionId(): string {
  if (typeof window === 'undefined') return ''
  
  let sessionId = localStorage.getItem('artnext_session_id')
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`
    localStorage.setItem('artnext_session_id', sessionId)
  }
  return sessionId
}

export default function FavoritesPage() {
  const [posts, setPosts] = useState<FavoritePost[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [mounted, setMounted] = useState(false)
  const [settings, setSettings] = useState({ siteName: 'ArtNext', footerText: '' })
  const [categories, setCategories] = useState<any[]>([])

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [settingsData, categoriesData] = await Promise.all([
          getBlogSettings(),
          getCategories()
        ])
        setSettings(settingsData)
        setCategories(categoriesData)
      } catch (error) {
        console.error('Error fetching initial data:', error)
      }
    }
    fetchData()
  }, [])

  useEffect(() => {
    if (!mounted) return
    
    const fetchFavorites = async () => {
      const sessionId = getSessionId()
      if (!sessionId) {
        setIsLoading(false)
        return
      }

      try {
        const res = await fetch(`/api/favorites?sessionId=${sessionId}`)
        if (res.ok) {
          const data = await res.json()
          setPosts(data.posts)
        }
      } catch (error) {
        console.error('Error fetching favorites:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchFavorites()
  }, [mounted])

  return (
    <div className="min-h-screen flex flex-col">
      <Header siteName={settings.siteName} categories={categories} />

      <main className="flex-1 pt-24 pb-8">
        <div className="container mx-auto px-4">
          {/* Back Button */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[var(--fg-muted)] hover:text-[var(--accent)] transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            На главную
          </Link>

          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <Bookmark className="w-6 h-6 text-[var(--accent)]" />
              <h1 className="font-display text-3xl font-bold">
                <span className="text-[var(--accent)]">{'//'}</span>
                {' '}
                Избранное
              </h1>
            </div>
            <p className="text-[var(--fg-muted)]">
              Ваши сохранённые статьи
            </p>
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <div className="text-[var(--accent)] animate-pulse">Загрузка...</div>
            </div>
          ) : posts.length === 0 ? (
            <div className="card-cyber p-12 text-center">
              <Bookmark className="w-12 h-12 mx-auto mb-4 text-[var(--fg-muted)]" />
              <h2 className="font-display text-xl font-bold mb-2">Пока пусто</h2>
              <p className="text-[var(--fg-muted)] mb-6">
                Добавляйте статьи в избранное, нажимая на иконку закладки
              </p>
              <Link
                href="/"
                className="btn-cyber inline-block"
              >
                Перейти к статьям
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post, index) => (
                <ScrollReveal key={post.id} delay={index * 50}>
                  <PostCard post={post as any} />
                </ScrollReveal>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer
        siteName={settings.siteName}
        footerText={settings.footerText}
        socialLinks={{}}
        categories={categories}
      />
    </div>
  )
}
