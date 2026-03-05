'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Plus, Edit, Trash2, Eye, ExternalLink, Search, MoreVertical } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { toast } from 'sonner'

interface Post {
  id: string
  title: string
  slug: string
  status: string
  featured: boolean
  viewCount: number
  createdAt: string
  publishedAt: string | null
  author: {
    name: string | null
    email: string
  }
  category: {
    name: string
    color: string
  } | null
  _count: {
    comments: number
  }
}

export default function AdminPostsPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)

  useEffect(() => {
    fetchPosts()
  }, [])

  async function fetchPosts(searchQuery = '') {
    setLoading(true)
    try {
      const res = await fetch(`/api/posts?perPage=100&status=&search=${encodeURIComponent(searchQuery)}`)
      const data = await res.json()
      if (data.success) {
        setPosts(data.data.posts)
      }
    } catch (error) {
      console.error('Ошибка загрузки постов:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    fetchPosts(search)
  }

  const handleDelete = async () => {
    if (!deleteId) return

    try {
      const res = await fetch(`/api/posts/${deleteId}`, {
        method: 'DELETE'
      })

      const data = await res.json()

      if (data.success) {
        toast.success('Пост удалён')
        setPosts(posts.filter(p => p.id !== deleteId))
      } else {
        toast.error(data.error || 'Ошибка удаления поста')
      }
    } catch (error) {
      toast.error('Ошибка удаления поста')
    } finally {
      setDeleteId(null)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] pt-24 pb-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-2xl font-bold">Посты</h1>
            <p className="text-[var(--fg-muted)]">Управление записями блога</p>
          </div>
          <div className="flex gap-2">
            <Link href="/admin">
              <Button variant="outline" size="sm" className="border-[var(--border)] text-[var(--fg-muted)]">
                ← Панель управления
              </Button>
            </Link>
            <Link href="/admin/posts/new">
              <Button className="btn-cyber">
                <Plus className="h-4 w-4 mr-2" />
                Новый пост
              </Button>
            </Link>
          </div>
        </div>

        {/* Search */}
        <div className="card-cyber mb-6">
          <div className="corner-deco tl" />
          <div className="corner-deco tr" />
          <CardContent className="p-4">
            <form onSubmit={handleSearch} className="flex gap-2">
              <Input
                placeholder="Поиск постов..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="max-w-md bg-transparent border-[var(--border)]"
              />
              <Button type="submit" variant="outline" className="border-[var(--border)] text-[var(--fg-muted)]">
                <Search className="h-4 w-4 mr-2" />
                Найти
              </Button>
            </form>
          </CardContent>
        </div>

        {/* Posts List */}
        <div className="card-cyber">
          <div className="corner-deco tl" />
          <div className="corner-deco tr" />
          <div className="corner-deco bl" />
          <div className="corner-deco br" />
          
          <CardContent className="p-0">
            {loading ? (
              <div className="p-8 text-center text-[var(--fg-muted)]">Загрузка...</div>
            ) : posts.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-[var(--fg-muted)] mb-4">Нет постов</p>
                <Link href="/admin/posts/new">
                  <Button className="btn-cyber">
                    <Plus className="h-4 w-4 mr-2" />
                    Создать первый пост
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[var(--border)]">
                {posts.map((post) => (
                  <div
                    key={post.id}
                    className="flex items-center justify-between p-4 hover:bg-[var(--bg-secondary)] transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-medium truncate">{post.title}</h3>
                        {post.featured && (
                          <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">
                            ★ Избранное
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-sm text-[var(--fg-muted)]">
                        <Badge
                          variant={post.status === 'PUBLISHED' ? 'default' : 'secondary'}
                          className={post.status === 'PUBLISHED' ? 'bg-[var(--accent)] text-[var(--bg)]' : ''}
                        >
                          {post.status === 'PUBLISHED' ? 'Опубликован' : 'Черновик'}
                        </Badge>
                        {post.category && (
                          <span
                            className="px-2 py-0.5 rounded text-white text-xs"
                            style={{ backgroundColor: post.category.color, boxShadow: `0 0 8px ${post.category.color}` }}
                          >
                            {post.category.name}
                          </span>
                        )}
                        <span>{post.author.name || post.author.email}</span>
                        <span className="flex items-center gap-1">
                          <Eye className="h-3 w-3" />
                          {post.viewCount}
                        </span>
                        <span>{post._count.comments} комм.</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {post.status === 'PUBLISHED' && (
                        <Link href={`/post/${post.slug}`} target="_blank">
                          <Button variant="ghost" size="icon" className="text-[var(--fg-muted)] hover:text-[var(--accent)]">
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </Link>
                      )}
                      <Link href={`/admin/posts/${post.id}`}>
                        <Button variant="ghost" size="icon" className="text-[var(--fg-muted)] hover:text-[var(--accent)]">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </Link>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="text-[var(--fg-muted)]">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-[var(--card)] border-[var(--border)]">
                          <DropdownMenuItem asChild>
                            <Link href={`/admin/posts/${post.id}`} className="text-[var(--fg)]">Редактировать</Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/post/${post.slug}`} target="_blank" className="text-[var(--fg)]">
                              Открыть
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-red-500 focus:text-red-500"
                            onClick={() => setDeleteId(post.id)}
                          >
                            Удалить
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </div>
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent className="bg-[var(--card)] border-[var(--border)]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[var(--fg)]">Удалить пост?</AlertDialogTitle>
            <AlertDialogDescription className="text-[var(--fg-muted)]">
              Это действие нельзя отменить. Пост будет удалён безвозвратно.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-transparent border-[var(--border)] text-[var(--fg-muted)]">Отмена</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Удалить
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
