'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  FileText,
  FolderOpen,
  Tag,
  MessageSquare,
  Eye,
  TrendingUp,
  Plus,
  Settings,
  ChevronRight,
  MessageCircle,
  Image as ImageIcon,
  Users,
  Key,
  ArrowUpRight,
  Activity
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface DashboardStats {
  totalPosts: number
  publishedPosts: number
  draftPosts: number
  totalComments: number
  pendingComments: number
  totalViews: number
  totalCategories: number
  totalTags: number
}

interface RecentPost {
  id: string
  title: string
  slug: string
  status: string
  viewCount: number
  createdAt: string
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentPosts, setRecentPosts] = useState<RecentPost[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const [statsRes, postsRes] = await Promise.all([
          fetch('/api/stats'),
          fetch('/api/posts?perPage=5&status=')
        ])

        if (statsRes.ok) {
          const statsData = await statsRes.json()
          setStats(statsData.data)
        }

        if (postsRes.ok) {
          const postsData = await postsRes.json()
          setRecentPosts(postsData.data.posts)
        }
      } catch (error) {
        console.error('Ошибка загрузки данных:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const statCards = [
    { title: 'Постов', value: stats?.totalPosts ?? 0, icon: FileText, color: '#00ff41', change: '+12%' },
    { title: 'Опубликовано', value: stats?.publishedPosts ?? 0, icon: TrendingUp, color: '#00ff41', change: '+8%' },
    { title: 'Черновиков', value: stats?.draftPosts ?? 0, icon: FileText, color: '#f59e0b', change: '0%' },
    { title: 'Просмотров', value: stats?.totalViews ?? 0, icon: Eye, color: '#8b5cf6', change: '+24%' },
    { title: 'Комментариев', value: stats?.totalComments ?? 0, icon: MessageSquare, color: '#ec4899', change: '+5%' },
    { title: 'Категорий', value: stats?.totalCategories ?? 0, icon: FolderOpen, color: '#06b6d4' },
    { title: 'Тегов', value: stats?.totalTags ?? 0, icon: Tag, color: '#10b981' }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Дашборд</h1>
          <p className="text-[var(--fg-muted)] text-sm">Обзор статистики и быстрые действия</p>
        </div>
        <Link href="/admin/posts/new">
          <Button className="btn-cyber">
            <Plus className="h-4 w-4 mr-2" />
            Новый пост
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {statCards.map((stat) => (
          <Card key={stat.title} className="card-cyber">
            <CardContent className="p-4">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center mb-3"
                style={{ backgroundColor: `${stat.color}20`, boxShadow: `0 0 20px ${stat.color}40` }}
              >
                <stat.icon className="h-5 w-5" style={{ color: stat.color }} />
              </div>
              <p className="text-2xl font-bold font-display">{loading ? '-' : stat.value.toLocaleString()}</p>
              <p className="text-sm text-[var(--fg-muted)]">{stat.title}</p>
              {stat.change && (
                <p className={`text-xs mt-1 ${stat.change.startsWith('+') ? 'text-green-500' : 'text-yellow-500'}`}>
                  {stat.change}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link href="/admin/posts" className="group">
          <Card className="card-cyber cursor-pointer group-hover:border-[var(--accent)] transition-colors">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="w-10 h-10 rounded-lg bg-[var(--accent)]/10 flex items-center justify-center">
                <FileText className="h-5 w-5 text-[var(--accent)]" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Посты</p>
                <p className="text-xs text-[var(--fg-muted)]">Управление записями</p>
              </div>
              <ChevronRight className="h-4 w-4 text-[var(--fg-muted)] group-hover:text-[var(--accent)] transition-colors" />
            </CardContent>
          </Card>
        </Link>
        <Link href="/admin/media" className="group">
          <Card className="card-cyber cursor-pointer group-hover:border-[var(--accent)] transition-colors">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                <ImageIcon className="h-5 w-5 text-purple-500" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Медиа</p>
                <p className="text-xs text-[var(--fg-muted)]">Загрузка файлов</p>
              </div>
              <ChevronRight className="h-4 w-4 text-[var(--fg-muted)] group-hover:text-purple-500 transition-colors" />
            </CardContent>
          </Card>
        </Link>
        <Link href="/admin/comments" className="group">
          <Card className="card-cyber cursor-pointer group-hover:border-[var(--accent)] transition-colors relative">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="w-10 h-10 rounded-lg bg-pink-500/10 flex items-center justify-center">
                <MessageCircle className="h-5 w-5 text-pink-500" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Комментарии</p>
                <p className="text-xs text-[var(--fg-muted)]">Модерация</p>
              </div>
              {stats && stats.pendingComments > 0 && (
                <Badge className="bg-yellow-500 text-black text-xs">
                  {stats.pendingComments}
                </Badge>
              )}
              <ChevronRight className="h-4 w-4 text-[var(--fg-muted)] group-hover:text-pink-500 transition-colors" />
            </CardContent>
          </Card>
        </Link>
        <Link href="/services/crm" className="group">
          <Card className="card-cyber cursor-pointer group-hover:border-[var(--accent)] transition-colors">
            <CardContent className="flex items-center gap-3 p-4">
              <div className="w-10 h-10 rounded-lg bg-cyan-500/10 flex items-center justify-center">
                <Users className="h-5 w-5 text-cyan-500" />
              </div>
              <div className="flex-1">
                <p className="font-medium">CRM</p>
                <p className="text-xs text-[var(--fg-muted)]">Клиенты и съёмки</p>
              </div>
              <ArrowUpRight className="h-4 w-4 text-[var(--fg-muted)] group-hover:text-cyan-500 transition-colors" />
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Posts */}
        <Card className="card-cyber">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-display text-lg flex items-center gap-2">
              <Activity className="h-5 w-5 text-[var(--accent)]" />
              Последние посты
            </CardTitle>
            <Link href="/admin/posts">
              <Button variant="ghost" size="sm" className="text-[var(--fg-muted)]">
                Все <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-14 bg-[var(--bg-secondary)] rounded animate-pulse" />
                ))}
              </div>
            ) : recentPosts.length === 0 ? (
              <div className="text-center py-8 text-[var(--fg-muted)]">
                <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>Нет постов</p>
                <Link href="/admin/posts/new">
                  <Button className="btn-cyber mt-4">
                    <Plus className="h-4 w-4 mr-2" />
                    Создать
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {recentPosts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/admin/posts/${post.id}`}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-[var(--bg-secondary)] transition-colors border border-transparent hover:border-[var(--border)] group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded bg-[var(--bg-secondary)] flex items-center justify-center flex-shrink-0">
                        <FileText className="h-4 w-4 text-[var(--fg-muted)]" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium truncate">{post.title}</p>
                        <p className="text-xs text-[var(--fg-muted)]">
                          {new Date(post.createdAt).toLocaleDateString('ru-RU')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <Badge
                        variant="outline"
                        className={post.status === 'PUBLISHED' 
                          ? 'border-green-500 text-green-500' 
                          : 'border-yellow-500 text-yellow-500'
                        }
                      >
                        {post.status === 'PUBLISHED' ? 'Опубл.' : 'Черновик'}
                      </Badge>
                      <span className="text-xs text-[var(--fg-muted)] flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        {post.viewCount}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card className="card-cyber">
          <CardHeader className="pb-2">
            <CardTitle className="font-display text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-[var(--accent)]" />
              Активность
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-[var(--bg-secondary)]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-[var(--fg-muted)]">Публикации</span>
                  <span className="text-sm font-medium text-green-500">+{(stats?.publishedPosts ?? 0) > 0 ? 'активно' : 'нет'}</span>
                </div>
                <div className="w-full h-2 bg-[var(--bg)] rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-[var(--accent)] to-green-500 rounded-full"
                    style={{ width: `${stats?.totalPosts ? Math.min((stats.publishedPosts / stats.totalPosts) * 100, 100) : 0}%` }}
                  />
                </div>
                <div className="flex justify-between mt-2 text-xs text-[var(--fg-muted)]">
                  <span>Опубликовано: {stats?.publishedPosts ?? 0}</span>
                  <span>Черновиков: {stats?.draftPosts ?? 0}</span>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-[var(--bg-secondary)]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-[var(--fg-muted)]">Вовлечённость</span>
                  <span className="text-sm font-medium text-purple-500">{stats?.totalViews ?? 0} просмотров</span>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-3">
                  <div className="text-center">
                    <p className="text-2xl font-bold">{stats?.totalComments ?? 0}</p>
                    <p className="text-xs text-[var(--fg-muted)]">Комментариев</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold">{stats?.totalViews ?? 0}</p>
                    <p className="text-xs text-[var(--fg-muted)]">Просмотров</p>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-[var(--bg-secondary)]">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[var(--fg-muted)]">Структура контента</span>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-3">
                  <div className="text-center">
                    <p className="text-2xl font-bold">{stats?.totalCategories ?? 0}</p>
                    <p className="text-xs text-[var(--fg-muted)]">Категорий</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold">{stats?.totalTags ?? 0}</p>
                    <p className="text-xs text-[var(--fg-muted)]">Тегов</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
