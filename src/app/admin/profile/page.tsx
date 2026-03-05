'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import {
  Loader2,
  User,
  Mail,
  Phone,
  Calendar,
  Shield,
  Key,
  Save,
  Camera,
  FileText,
  Image as ImageIcon,
  MessageSquare,
  Users,
  Activity
} from 'lucide-react'

interface UserProfile {
  id: string
  email: string
  name: string | null
  role: string
  avatar: string | null
  bio: string | null
  phone: string | null
  createdAt: string
  updatedAt: string
  _count?: {
    posts: number
    comments: number
    media: number
    photoClients: number
  }
}

interface ActivityItem {
  id: string
  type: 'post' | 'comment' | 'media'
  title: string
  date: string
  status?: string
}

const roleLabels: Record<string, string> = {
  ADMIN: 'Администратор',
  EDITOR: 'Редактор',
  AUTHOR: 'Автор',
  CLIENT: 'Клиент',
  PHOTOGRAPHER: 'Фотограф'
}

const roleColors: Record<string, string> = {
  ADMIN: 'bg-red-500 text-white',
  EDITOR: 'bg-purple-500 text-white',
  AUTHOR: 'bg-blue-500 text-white',
  CLIENT: 'bg-green-500 text-white',
  PHOTOGRAPHER: 'bg-cyan-500 text-white'
}

const roleDescriptions: Record<string, string[]> = {
  ADMIN: ['Полный доступ ко всем функциям', 'Управление пользователями', 'Настройки системы', 'Доступ к CRM'],
  EDITOR: ['Управление контентом', 'Модерация комментариев', 'Редактирование постов', 'Управление медиа'],
  AUTHOR: ['Создание постов', 'Редактирование своих постов', 'Загрузка медиа', 'Комментарии'],
  PHOTOGRAPHER: ['Доступ к CRM', 'Управление клиентами', 'Съёмки и платежи', 'Личный кабинет'],
  CLIENT: ['Личный кабинет', 'Просмотр съёмок', 'История платежей', 'Галереи']
}

export default function AdminProfilePage() {
  const { data: session, update } = useSession()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [activities, setActivities] = useState<ActivityItem[]>([])
  
  // Form state
  const [form, setForm] = useState({
    name: '',
    phone: '',
    bio: '',
    newPassword: '',
    confirmPassword: ''
  })

  useEffect(() => {
    if (session?.user) {
      fetchProfile()
    } else if (session !== undefined) {
      // Session loaded but no user - stop loading
      setLoading(false)
    }
  }, [session])

  const fetchProfile = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/users?id=' + (session?.user as any)?.id)
      if (res.ok) {
        const data = await res.json()
        setProfile(data.user)
        setForm({
          name: data.user?.name || '',
          phone: data.user?.phone || '',
          bio: data.user?.bio || '',
          newPassword: '',
          confirmPassword: ''
        })
        
        fetchActivities()
      }
    } catch (error) {
      toast.error('Ошибка загрузки профиля')
    } finally {
      setLoading(false)
    }
  }

  const fetchActivities = async () => {
    try {
      const postsRes = await fetch(`/api/posts?authorId=${(session?.user as any)?.id}&perPage=5`)
      if (postsRes.ok) {
        const data = await postsRes.json()
        const postActivities: ActivityItem[] = (data.data?.posts || []).map((p: any) => ({
          id: p.id,
          type: 'post' as const,
          title: p.title,
          date: p.createdAt,
          status: p.status
        }))
        setActivities(postActivities)
      }
    } catch (error) {
      console.error('Error fetching activities:', error)
    }
  }

  const handleSaveProfile = async () => {
    if (form.newPassword && form.newPassword !== form.confirmPassword) {
      toast.error('Пароли не совпадают')
      return
    }

    if (form.newPassword && form.newPassword.length < 6) {
      toast.error('Пароль должен быть не менее 6 символов')
      return
    }

    setSaving(true)
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: (session?.user as any)?.id,
          name: form.name,
          phone: form.phone,
          bio: form.bio,
          password: form.newPassword || undefined
        })
      })

      const data = await res.json()
      if (res.ok) {
        toast.success('Профиль обновлён')
        setProfile(data.user)
        setForm(prev => ({
          ...prev,
          newPassword: '',
          confirmPassword: ''
        }))
        if (update) {
          await update({ name: form.name })
        }
      } else {
        toast.error(data.error || 'Ошибка сохранения')
      }
    } catch {
      toast.error('Ошибка сохранения')
    } finally {
      setSaving(false)
    }
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    })
  }

  const formatDateTime = (date: string) => {
    return new Date(date).toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading || session === undefined) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--accent)]" />
      </div>
    )
  }

  if (!session?.user) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-4">
        <User className="h-16 w-16 text-[var(--fg-muted)] opacity-50" />
        <h2 className="font-display text-xl font-bold">Необходима авторизация</h2>
        <p className="text-[var(--fg-muted)]">Войдите в систему для доступа к профилю</p>
        <Button className="btn-cyber" onClick={() => window.location.href = '/admin'}>
          На главную
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Профиль</h1>
          <p className="text-[var(--fg-muted)] text-sm">Управление аккаунтом и настройками</p>
        </div>
        <Button className="btn-cyber" onClick={handleSaveProfile} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
          Сохранить
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Profile Card */}
        <div className="space-y-6">
          {/* Avatar & Info */}
          <Card className="card-cyber">
            <CardContent className="p-6 text-center">
              <div className="relative inline-block mb-4">
                <div className="w-24 h-24 rounded-full bg-[var(--accent)]/10 flex items-center justify-center border-2 border-[var(--accent)]">
                  {profile?.avatar ? (
                    <img src={profile.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <span className="text-3xl font-bold text-[var(--accent)]">
                      {(profile?.name || profile?.email || 'A')[0]?.toUpperCase()}
                    </span>
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="absolute bottom-0 right-0 h-8 w-8 p-0 rounded-full bg-[var(--bg-secondary)]"
                >
                  <Camera className="h-4 w-4" />
                </Button>
              </div>
              
              <h2 className="font-display text-xl font-bold">{profile?.name || 'Без имени'}</h2>
              <p className="text-[var(--fg-muted)] text-sm mb-3">{profile?.email}</p>
              
              <Badge className={roleColors[profile?.role || 'AUTHOR']}>
                {roleLabels[profile?.role || 'AUTHOR']}
              </Badge>
              
              <div className="mt-4 pt-4 border-t border-[var(--border)] text-sm text-[var(--fg-muted)]">
                <div className="flex items-center justify-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>На сайте с {formatDate(profile?.createdAt || new Date().toISOString())}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats */}
          <Card className="card-cyber">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Activity className="h-4 w-4 text-[var(--accent)]" />
                Статистика
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 rounded-lg bg-[var(--bg-secondary)]">
                <FileText className="h-5 w-5 mx-auto text-blue-500 mb-1" />
                <p className="text-xl font-bold">{profile?._count?.posts || 0}</p>
                <p className="text-xs text-[var(--fg-muted)]">Постов</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-[var(--bg-secondary)]">
                <ImageIcon className="h-5 w-5 mx-auto text-purple-500 mb-1" />
                <p className="text-xl font-bold">{profile?._count?.media || 0}</p>
                <p className="text-xs text-[var(--fg-muted)]">Медиа</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-[var(--bg-secondary)]">
                <MessageSquare className="h-5 w-5 mx-auto text-green-500 mb-1" />
                <p className="text-xl font-bold">{profile?._count?.comments || 0}</p>
                <p className="text-xs text-[var(--fg-muted)]">Комментариев</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-[var(--bg-secondary)]">
                <Users className="h-5 w-5 mx-auto text-cyan-500 mb-1" />
                <p className="text-xl font-bold">{profile?._count?.photoClients || 0}</p>
                <p className="text-xs text-[var(--fg-muted)]">Клиентов</p>
              </div>
            </CardContent>
          </Card>

          {/* Permissions */}
          <Card className="card-cyber">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Shield className="h-4 w-4 text-[var(--accent)]" />
                Права доступа
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {roleDescriptions[profile?.role || 'AUTHOR'].map((permission, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                    {permission}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Edit Forms */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <Card className="card-cyber">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-[var(--accent)]" />
                Основная информация
              </CardTitle>
              <CardDescription>Ваши личные данные</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-[var(--fg-muted)] flex items-center gap-2 mb-1">
                    <User className="h-3 w-3" />
                    Имя
                  </label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Ваше имя"
                    className="bg-transparent border-[var(--border)]"
                  />
                </div>
                <div>
                  <label className="text-sm text-[var(--fg-muted)] flex items-center gap-2 mb-1">
                    <Mail className="h-3 w-3" />
                    Email
                  </label>
                  <Input
                    value={profile?.email || ''}
                    disabled
                    className="bg-[var(--bg-secondary)] border-[var(--border)] opacity-70"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm text-[var(--fg-muted)] flex items-center gap-2 mb-1">
                  <Phone className="h-3 w-3" />
                  Телефон
                </label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+7 999 123-45-67"
                  className="bg-transparent border-[var(--border)]"
                />
              </div>
              <div>
                <label className="text-sm text-[var(--fg-muted)] mb-1 block">О себе</label>
                <textarea
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  placeholder="Расскажите немного о себе..."
                  className="w-full px-3 py-2 bg-transparent border border-[var(--border)] rounded-lg min-h-[100px] resize-none focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
            </CardContent>
          </Card>

          {/* Password */}
          <Card className="card-cyber">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="h-5 w-5 text-[var(--accent)]" />
                Изменить пароль
              </CardTitle>
              <CardDescription>Оставьте пустым, чтобы не менять</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm text-[var(--fg-muted)] mb-1 block">Новый пароль</label>
                <Input
                  type="password"
                  value={form.newPassword}
                  onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                  placeholder="Минимум 6 символов"
                  className="bg-transparent border-[var(--border)]"
                />
              </div>
              <div>
                <label className="text-sm text-[var(--fg-muted)] mb-1 block">Подтвердите пароль</label>
                <Input
                  type="password"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  placeholder="Повторите пароль"
                  className="bg-transparent border-[var(--border)]"
                />
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="card-cyber">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-[var(--accent)]" />
                Последняя активность
              </CardTitle>
            </CardHeader>
            <CardContent>
              {activities.length === 0 ? (
                <div className="text-center py-8 text-[var(--fg-muted)]">
                  <Activity className="h-10 w-10 mx-auto opacity-50 mb-2" />
                  <p>Нет недавней активности</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activities.map((activity) => (
                    <div
                      key={activity.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-[var(--bg-secondary)]"
                    >
                      <div className="flex items-center gap-3">
                        {activity.type === 'post' && <FileText className="h-4 w-4 text-blue-500" />}
                        {activity.type === 'comment' && <MessageSquare className="h-4 w-4 text-green-500" />}
                        {activity.type === 'media' && <ImageIcon className="h-4 w-4 text-purple-500" />}
                        <div>
                          <p className="font-medium text-sm">{activity.title}</p>
                          <p className="text-xs text-[var(--fg-muted)]">{formatDateTime(activity.date)}</p>
                        </div>
                      </div>
                      {activity.status && (
                        <Badge variant="outline" className="text-xs">
                          {activity.status === 'PUBLISHED' ? 'Опубликован' : 'Черновик'}
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
