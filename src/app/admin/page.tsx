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
  Activity,
  Zap,
  Calendar,
  BarChart3,
  Sparkles,
  Camera
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { QuickActions } from '@/components/admin/QuickActions'
import { RecentComments } from '@/components/admin/RecentComments'
import { ActivityChart, generateMockActivity } from '@/components/admin/ActivityChart'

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
  likeCount: number
  createdAt: string
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentPosts, setRecentPosts] = useState<RecentPost[]>([])
  const [loading, setLoading] = useState(true)
  const [activityData] = useState(() => generateMockActivity())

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
    { title: 'Постов', value: stats?.totalPosts ?? 0, icon: FileText, color: '#00ff41', bgColor: 'rgba(0, 255, 65, 0.1)' },
    { title: 'Опубликовано', value: stats?.publishedPosts ?? 0, icon: TrendingUp, color: '#22c55e', bgColor: 'rgba(34, 197, 94, 0.1)' },
    { title: 'Черновиков', value: stats?.draftPosts ?? 0, icon: FileText, color: '#f59e0b', bgColor: 'rgba(245, 158, 11, 0.1)' },
    { title: 'Просмотров', value: stats?.totalViews ?? 0, icon: Eye, color: '#8b5cf6', bgColor: 'rgba(139, 92, 246, 0.1)' },
    { title: 'Комментариев', value: stats?.totalComments ?? 0, icon: MessageSquare, color: '#ec4899', bgColor: 'rgba(236, 72, 153, 0.1)' },
    { title: 'Категорий', value: stats?.totalCategories ?? 0, icon: FolderOpen, color: '#06b6d4', bgColor: 'rgba(6, 182, 212, 0.1)' },
    { title: 'Тегов', value: stats?.totalTags ?? 0, icon: Tag, color: '#10b981', bgColor: 'rgba(16, 185, 129, 0.1)' },
  ]

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <section>
        <QuickActions />
      </section>

      {/* Stats Grid */}
      <section>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {statCards.map((stat) => (
            <Card key={stat.title} className="card-cyber">
              <CardContent className="p-4">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center mb-2"
                  style={{ backgroundColor: stat.bgColor }}
                >
                  <stat.icon className="h-4 w-4" style={{ color: stat.color }} />
                </div>
                <p className="text-xl font-bold font-display">
                  {loading ? '-' : stat.value.toLocaleString()}
                </p>
                <p className="text-xs text-[var(--fg-muted)]">{stat.title}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity Chart */}
        <Card className="card-cyber lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-display text-lg flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-[var(--accent)]" />
              Активность за неделю
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ActivityChart data={activityData} />
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card className="card-cyber">
          <CardHeader className="pb-2">
            <CardTitle className="font-display text-lg flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[var(--accent)]" />
              Статистика
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Publication Rate */}
            <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-[var(--fg-muted)]">Публикации</span>
                <span className="text-xs text-green-500">
                  {stats?.totalPosts && stats.totalPosts > 0 
                    ? Math.round((stats.publishedPosts / stats.totalPosts) * 100) 
                    : 0}%
                </span>
              </div>
              <div className="w-full h-2 bg-[var(--bg)] rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-[var(--accent)] to-green-500 rounded-full transition-all duration-500"
                  style={{ width: `${stats?.totalPosts ? Math.min((stats.publishedPosts / stats.totalPosts) * 100, 100) : 0}%` }}
                />
              </div>
              <div className="flex justify-between mt-2 text-xs text-[var(--fg-muted)]">
                <span>{stats?.publishedPosts ?? 0} опубликовано</span>
                <span>{stats?.draftPosts ?? 0} черновиков</span>
              </div>
            </div>

            {/* Engagement */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-[var(--bg-secondary)] text-center">
                <p className="text-2xl font-bold text-purple-500">{stats?.totalViews ?? 0}</p>
                <p className="text-xs text-[var(--fg-muted)]">Просмотров</p>
              </div>
              <div className="p-3 rounded-lg bg-[var(--bg-secondary)] text-center">
                <p className="text-2xl font-bold text-pink-500">{stats?.totalComments ?? 0}</p>
                <p className="text-xs text-[var(--fg-muted)]">Комментариев</p>
              </div>
            </div>

            {/* Pending Actions */}
            {(stats?.pendingComments ?? 0) > 0 && (
              <Link href="/admin/comments" className="block">
                <div className="p-3 rounded-lg border border-yellow-500/30 bg-yellow-500/5 hover:bg-yellow-500/10 transition-colors">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                      <MessageCircle className="h-4 w-4 text-yellow-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-yellow-500">
                        {stats?.pendingComments} комментариев ожидают проверки
                      </p>
                      <p className="text-xs text-[var(--fg-muted)]">Нажмите для модерации</p>
                    </div>
                  </div>
                </div>
              </Link>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Second Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Posts */}
        <Card className="card-cyber">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-display text-lg flex items-center gap-2">
              <FileText className="h-5 w-5 text-[var(--accent)]" />
              Последние посты
            </CardTitle>
            <Link href="/admin/posts">
              <Button variant="ghost" size="sm" className="text-[var(--fg-muted)] h-8">
                Все <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-12 bg-[var(--bg-secondary)] rounded animate-pulse" />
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
              <div className="space-y-1">
                {recentPosts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/admin/posts/${post.id}`}
                    className="flex items-center justify-between p-2.5 rounded-lg hover:bg-[var(--bg-secondary)] transition-colors border border-transparent hover:border-[var(--border)] group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded bg-[var(--bg-secondary)] flex items-center justify-center flex-shrink-0">
                        <FileText className="h-4 w-4 text-[var(--fg-muted)]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{post.title}</p>
                        <p className="text-xs text-[var(--fg-muted)]">
                          {new Date(post.createdAt).toLocaleDateString('ru-RU')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Badge
                        variant="outline"
                        className={`text-xs ${post.status === 'PUBLISHED' 
                          ? 'border-green-500/50 text-green-500' 
                          : 'border-yellow-500/50 text-yellow-500'
                        }`}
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

        {/* Recent Comments */}
        <Card className="card-cyber">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="font-display text-lg flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-[var(--accent)]" />
              Комментарии
            </CardTitle>
            <Link href="/admin/comments">
              <Button variant="ghost" size="sm" className="text-[var(--fg-muted)] h-8">
                Все <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <RecentComments />
          </CardContent>
        </Card>
      </div>

      {/* Services Section */}
      <Card className="card-cyber">
        <CardHeader className="pb-2">
          <CardTitle className="font-display text-lg flex items-center gap-2">
            <Zap className="h-5 w-5 text-[var(--accent)]" />
            Быстрый доступ к сервисам
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Link href="/services/pdf-tools" className="group">
              <div className="p-4 rounded-lg border border-red-500/30 bg-red-500/5 hover:border-red-500 hover:bg-red-500/10 transition-all">
                <FileText className="h-8 w-8 text-red-500 mb-2" />
                <p className="font-medium text-sm">PDF Инструменты</p>
                <p className="text-xs text-[var(--fg-muted)]">NEW • Обработка PDF</p>
              </div>
            </Link>
            <Link href="/services/crm" className="group">
              <div className="p-4 rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] hover:border-[var(--accent)] hover:bg-[var(--accent)]/5 transition-all">
                <Camera className="h-8 w-8 text-cyan-500 mb-2" />
                <p className="font-medium text-sm">CRM Фотографа</p>
                <p className="text-xs text-[var(--fg-muted)]">Клиенты и съёмки</p>
              </div>
            </Link>
            <Link href="/services/photo-editor" className="group">
              <div className="p-4 rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] hover:border-[var(--accent)] hover:bg-[var(--accent)]/5 transition-all">
                <ImageIcon className="h-8 w-8 text-purple-500 mb-2" />
                <p className="font-medium text-sm">Фото Редактор</p>
                <p className="text-xs text-[var(--fg-muted)]">Обработка фото</p>
              </div>
            </Link>
            <Link href="/services/logo-generator" className="group">
              <div className="p-4 rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] hover:border-[var(--accent)] hover:bg-[var(--accent)]/5 transition-all">
                <Sparkles className="h-8 w-8 text-yellow-500 mb-2" />
                <p className="font-medium text-sm">Генератор логотипов</p>
                <p className="text-xs text-[var(--fg-muted)]">AI логотипы</p>
              </div>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
