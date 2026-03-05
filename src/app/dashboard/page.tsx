'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import { Header } from '@/components/blog/Header'
import { Footer } from '@/components/blog/Footer'
import { getBlogSettings, getCategories } from '@/lib/blog'
import {
  Loader2,
  User,
  Calendar,
  CreditCard,
  Camera,
  Settings,
  Clock,
  MapPin,
  ExternalLink,
  ArrowRight,
  Shield,
  FileText,
  Image as ImageIcon,
  MessageSquare,
  Users,
  Activity,
  Save,
  Key,
  Phone,
  Mail,
  Edit
} from 'lucide-react'

interface PhotoClient {
  id: string
  name: string
  email: string
  phone: string | null
  status: string
  shoots: PhotoShoot[]
  payments: Payment[]
}

interface PhotoShoot {
  id: string
  title: string
  description: string | null
  location: string | null
  shootDate: string
  duration: number
  shootType: string
  status: string
  price: number
  deposit: number
  galleryUrl: string | null
  photosCount: number
  deliveredAt: string | null
}

interface Payment {
  id: string
  amount: number
  type: string
  status: string
  method: string | null
  paidAt: string | null
  shoot?: { title: string }
}

interface UserProfile {
  id: string
  email: string
  name: string | null
  role: string
  avatar: string | null
  bio: string | null
  phone: string | null
  createdAt: string
  _count?: {
    posts: number
    comments: number
    media: number
  }
}

const shootTypes: Record<string, string> = {
  PORTRAIT: 'Портрет',
  WEDDING: 'Свадьба',
  FAMILY: 'Семейная',
  EVENT: 'Мероприятие',
  COMMERCIAL: 'Коммерция',
  PRODUCT: 'Продукты',
  BOUDOIR: 'Будуар',
  NEWBORN: 'Новорождённые',
  GRADUATION: 'Выпускной',
  CORPORATE: 'Корпоратив',
  OTHER: 'Другое'
}

const shootStatusColors: Record<string, string> = {
  INQUIRY: 'bg-gray-500',
  CONFIRMED: 'bg-blue-500',
  SCHEDULED: 'bg-yellow-500',
  COMPLETED: 'bg-green-500',
  DELIVERED: 'bg-purple-500',
  CANCELLED: 'bg-red-500'
}

const paymentStatusColors: Record<string, string> = {
  PENDING: 'bg-yellow-500',
  PAID: 'bg-green-500',
  PARTIAL: 'bg-orange-500',
  REFUNDED: 'bg-red-500'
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

export default function DashboardPage() {
  const { data: session, status, update } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [clientData, setClientData] = useState<PhotoClient | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [settings, setSettings] = useState<any>(null)
  const [categories, setCategories] = useState<any[]>([])
  
  // Form state
  const [form, setForm] = useState({
    name: '',
    phone: '',
    bio: '',
    newPassword: '',
    confirmPassword: ''
  })

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  useEffect(() => {
    if (session?.user) {
      Promise.all([
        fetchProfile(),
        fetchClientData(),
        fetchSettings()
      ]).finally(() => setLoading(false))
    }
  }, [session])

  const fetchSettings = async () => {
    try {
      const [settingsRes, categoriesRes] = await Promise.all([
        getBlogSettings(),
        getCategories()
      ])
      setSettings(settingsRes)
      setCategories(categoriesRes)
    } catch (error) {
      console.error('Error fetching settings:', error)
    }
  }

  const fetchProfile = async () => {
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
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
    }
  }

  const fetchClientData = async () => {
    try {
      const res = await fetch(`/api/crm?type=clients&email=${session?.user?.email}`)
      if (res.ok) {
        const data = await res.json()
        if (data.clients && data.clients.length > 0) {
          const clientRes = await fetch(`/api/crm?type=clients&id=${data.clients[0].id}`)
          if (clientRes.ok) {
            const clientData = await clientRes.json()
            setClientData(clientData.client)
          }
        }
      }
    } catch (error) {
      console.error('Error fetching client data:', error)
    }
  }

  const handleSaveProfile = async () => {
    if (form.newPassword && form.newPassword !== form.confirmPassword) {
      toast.error('Пароли не совпадают')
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

  const formatMoney = (amount: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      maximumFractionDigits: 0
    }).format(amount)
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--accent)]" />
      </div>
    )
  }

  if (!session) {
    return null
  }

  const userRole = (session?.user as any)?.role || 'CLIENT'
  const isAdmin = userRole === 'ADMIN' || userRole === 'EDITOR' || userRole === 'AUTHOR'
  const isClient = userRole === 'CLIENT' || userRole === 'PHOTOGRAPHER'

  const upcomingShoots = clientData?.shoots
    ?.filter(s => new Date(s.shootDate) >= new Date() && s.status !== 'CANCELLED')
    .sort((a, b) => new Date(a.shootDate).getTime() - new Date(b.shootDate).getTime()) || []

  const pastShoots = clientData?.shoots
    ?.filter(s => new Date(s.shootDate) < new Date() || s.status === 'COMPLETED' || s.status === 'DELIVERED')
    .sort((a, b) => new Date(b.shootDate).getTime() - new Date(a.shootDate).getTime()) || []

  const pendingPayments = clientData?.payments?.filter(p => p.status === 'PENDING') || []
  const totalPaid = clientData?.payments
    ?.filter(p => p.status === 'PAID')
    .reduce((sum, p) => sum + p.amount, 0) || 0

  return (
    <div className="min-h-screen bg-[var(--bg)] flex flex-col">
      <Header 
        siteName={settings?.siteName || 'ArtNext'} 
        categories={categories}
        menuItems={[]}
      />
      
      <main className="flex-1 pt-24 pb-8">
        <div className="container mx-auto px-4 max-w-5xl">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="font-display text-2xl font-bold flex items-center gap-2">
                <User className="h-6 w-6 text-[var(--accent)]" />
                Личный кабинет
              </h1>
              <p className="text-[var(--fg-muted)] mt-1">
                Добро пожаловать, {session.user?.name || session.user?.email}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge className={roleColors[userRole]}>
                {roleLabels[userRole]}
              </Badge>
              {isAdmin && (
                <Link href="/admin">
                  <Button variant="outline" className="border-[var(--accent)] text-[var(--accent)]">
                    <Shield className="h-4 w-4 mr-2" />
                    Админка
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {/* Role-specific stats */}
            {isClient && clientData && (
              <>
                <Card className="card-cyber">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-blue-500/10">
                        <Calendar className="h-5 w-5 text-blue-500" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold">{upcomingShoots.length}</p>
                        <p className="text-xs text-[var(--fg-muted)]">Предстоящих</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="card-cyber">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-green-500/10">
                        <Camera className="h-5 w-5 text-green-500" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold">{pastShoots.length}</p>
                        <p className="text-xs text-[var(--fg-muted)]">Съёмок</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="card-cyber">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-purple-500/10">
                        <CreditCard className="h-5 w-5 text-purple-500" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold">{formatMoney(totalPaid)}</p>
                        <p className="text-xs text-[var(--fg-muted)]">Оплачено</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="card-cyber">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-yellow-500/10">
                        <CreditCard className="h-5 w-5 text-yellow-500" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold">{pendingPayments.length}</p>
                        <p className="text-xs text-[var(--fg-muted)]">К оплате</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}

            {/* Admin/Author stats */}
            {isAdmin && profile && (
              <>
                <Card className="card-cyber">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-blue-500/10">
                        <FileText className="h-5 w-5 text-blue-500" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold">{profile._count?.posts || 0}</p>
                        <p className="text-xs text-[var(--fg-muted)]">Постов</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="card-cyber">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-purple-500/10">
                        <ImageIcon className="h-5 w-5 text-purple-500" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold">{profile._count?.media || 0}</p>
                        <p className="text-xs text-[var(--fg-muted)]">Медиа</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="card-cyber">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-green-500/10">
                        <MessageSquare className="h-5 w-5 text-green-500" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold">{profile._count?.comments || 0}</p>
                        <p className="text-xs text-[var(--fg-muted)]">Комментариев</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="card-cyber">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-cyan-500/10">
                        <Calendar className="h-5 w-5 text-cyan-500" />
                      </div>
                      <div>
                        <p className="text-sm font-bold">{formatDate(profile.createdAt)}</p>
                        <p className="text-xs text-[var(--fg-muted)]">На сайте с</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>

          {/* Main Content */}
          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="grid grid-cols-2 md:grid-cols-4">
              <TabsTrigger value="profile" className="gap-2">
                <User className="h-4 w-4" />
                Профиль
              </TabsTrigger>
              {isClient && (
                <TabsTrigger value="shoots" className="gap-2">
                  <Camera className="h-4 w-4" />
                  Съёмки
                </TabsTrigger>
              )}
              {isClient && (
                <TabsTrigger value="payments" className="gap-2">
                  <CreditCard className="h-4 w-4" />
                  Платежи
                </TabsTrigger>
              )}
              {isAdmin && (
                <TabsTrigger value="quick-actions" className="gap-2">
                  <Activity className="h-4 w-4" />
                  Быстрые действия
                </TabsTrigger>
              )}
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile">
              <Card className="card-cyber">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5 text-[var(--accent)]" />
                    Информация профиля
                  </CardTitle>
                  <CardDescription>Ваши личные данные и настройки</CardDescription>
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
                        value={session?.user?.email || ''}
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

                  <div className="pt-4 border-t border-[var(--border)]">
                    <h4 className="font-medium mb-3 flex items-center gap-2">
                      <Key className="h-4 w-4 text-[var(--accent)]" />
                      Изменить пароль
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                    </div>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <Button className="btn-cyber" onClick={handleSaveProfile} disabled={saving}>
                      {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                      Сохранить
                    </Button>
                    {isAdmin && (
                      <Link href="/admin/profile">
                        <Button variant="outline" className="border-[var(--accent)] text-[var(--accent)]">
                          <Edit className="h-4 w-4 mr-2" />
                          Расширенные настройки
                        </Button>
                      </Link>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Shoots Tab (for clients) */}
            {isClient && (
              <TabsContent value="shoots">
                {upcomingShoots.length > 0 && (
                  <Card className="card-cyber mb-6">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Clock className="h-5 w-5 text-[var(--accent)]" />
                        Предстоящие съёмки
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {upcomingShoots.map(shoot => (
                          <div
                            key={shoot.id}
                            className="flex items-center justify-between p-4 rounded-lg bg-[var(--bg-secondary)]"
                          >
                            <div className="flex items-center gap-4">
                              <div className={`w-3 h-3 rounded-full ${shootStatusColors[shoot.status]}`} />
                              <div>
                                <p className="font-medium">{shoot.title}</p>
                                <div className="flex items-center gap-4 text-sm text-[var(--fg-muted)]">
                                  <span className="flex items-center gap-1">
                                    <Calendar className="h-3 w-3" />
                                    {formatDateTime(shoot.shootDate)}
                                  </span>
                                  <span>{shoot.duration} мин</span>
                                  {shoot.location && (
                                    <span className="flex items-center gap-1">
                                      <MapPin className="h-3 w-3" />
                                      {shoot.location}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge variant="outline" className="border-[var(--border)]">
                                {shootTypes[shoot.shootType] || shoot.shootType}
                              </Badge>
                              <p className="text-sm font-medium mt-1">{formatMoney(shoot.price)}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Card className="card-cyber">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Camera className="h-5 w-5 text-[var(--accent)]" />
                      История съёмок
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {pastShoots.length === 0 ? (
                      <div className="text-center py-8 text-[var(--fg-muted)]">
                        <Camera className="h-12 w-12 mx-auto opacity-50 mb-4" />
                        <p>История съёмок пуста</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {pastShoots.map(shoot => (
                          <div
                            key={shoot.id}
                            className="flex items-center justify-between p-4 rounded-lg bg-[var(--bg-secondary)]"
                          >
                            <div className="flex items-center gap-4">
                              <div className={`w-3 h-3 rounded-full ${shootStatusColors[shoot.status]}`} />
                              <div>
                                <p className="font-medium">{shoot.title}</p>
                                <div className="flex items-center gap-4 text-sm text-[var(--fg-muted)]">
                                  <span>{formatDate(shoot.shootDate)}</span>
                                  <Badge variant="outline" className="border-[var(--border)] text-xs">
                                    {shootTypes[shoot.shootType] || shoot.shootType}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              {shoot.galleryUrl && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="border-[var(--accent)] text-[var(--accent)]"
                                  onClick={() => window.open(shoot.galleryUrl!, '_blank')}
                                >
                                  <ExternalLink className="h-4 w-4 mr-1" />
                                  Галерея
                                </Button>
                              )}
                              {shoot.photosCount > 0 && (
                                <span className="text-sm text-[var(--fg-muted)]">
                                  {shoot.photosCount} фото
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            )}

            {/* Payments Tab (for clients) */}
            {isClient && (
              <TabsContent value="payments">
                {pendingPayments.length > 0 && (
                  <Card className="card-cyber mb-6 border-yellow-500/30">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center gap-2 text-yellow-500">
                        <CreditCard className="h-5 w-5" />
                        К оплате
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {pendingPayments.map(payment => (
                          <div
                            key={payment.id}
                            className="flex items-center justify-between p-4 rounded-lg bg-yellow-500/5 border border-yellow-500/20"
                          >
                            <div>
                              <p className="font-medium text-yellow-500">{formatMoney(payment.amount)}</p>
                              <p className="text-sm text-[var(--fg-muted)]">
                                {payment.shoot?.title || 'Депозит'}
                              </p>
                            </div>
                            <Badge variant="outline" className="border-yellow-500 text-yellow-500">
                              Ожидает оплаты
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Card className="card-cyber">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <CreditCard className="h-5 w-5 text-[var(--accent)]" />
                      История платежей
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {!clientData?.payments || clientData.payments.length === 0 ? (
                      <div className="text-center py-8 text-[var(--fg-muted)]">
                        <CreditCard className="h-12 w-12 mx-auto opacity-50 mb-4" />
                        <p>История платежей пуста</p>
                      </div>
                    ) : (
                      <div className="divide-y divide-[var(--border)]">
                        {clientData.payments.map(payment => (
                          <div
                            key={payment.id}
                            className="flex items-center justify-between py-4"
                          >
                            <div className="flex items-center gap-4">
                              <div className={`w-3 h-3 rounded-full ${paymentStatusColors[payment.status]}`} />
                              <div>
                                <p className="font-medium">{formatMoney(payment.amount)}</p>
                                <p className="text-sm text-[var(--fg-muted)]">
                                  {payment.shoot?.title || payment.type}
                                  {payment.paidAt && ` • ${formatDate(payment.paidAt)}`}
                                </p>
                              </div>
                            </div>
                            <Badge variant="outline" className="border-[var(--border)]">
                              {payment.status === 'PAID' ? 'Оплачено' : payment.status}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            )}

            {/* Quick Actions Tab (for admins) */}
            {isAdmin && (
              <TabsContent value="quick-actions">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Link href="/admin/posts/new">
                    <Card className="card-cyber cursor-pointer hover:border-[var(--accent)] transition-colors">
                      <CardContent className="p-4 flex items-center gap-4">
                        <div className="p-3 rounded-lg bg-blue-500/10">
                          <FileText className="h-6 w-6 text-blue-500" />
                        </div>
                        <div>
                          <p className="font-medium">Создать пост</p>
                          <p className="text-sm text-[var(--fg-muted)]">Написать новую статью</p>
                        </div>
                        <ArrowRight className="h-5 w-5 ml-auto text-[var(--fg-muted)]" />
                      </CardContent>
                    </Card>
                  </Link>

                  <Link href="/admin/media">
                    <Card className="card-cyber cursor-pointer hover:border-[var(--accent)] transition-colors">
                      <CardContent className="p-4 flex items-center gap-4">
                        <div className="p-3 rounded-lg bg-purple-500/10">
                          <ImageIcon className="h-6 w-6 text-purple-500" />
                        </div>
                        <div>
                          <p className="font-medium">Медиафайлы</p>
                          <p className="text-sm text-[var(--fg-muted)]">Управление файлами</p>
                        </div>
                        <ArrowRight className="h-5 w-5 ml-auto text-[var(--fg-muted)]" />
                      </CardContent>
                    </Card>
                  </Link>

                  <Link href="/admin/comments">
                    <Card className="card-cyber cursor-pointer hover:border-[var(--accent)] transition-colors">
                      <CardContent className="p-4 flex items-center gap-4">
                        <div className="p-3 rounded-lg bg-green-500/10">
                          <MessageSquare className="h-6 w-6 text-green-500" />
                        </div>
                        <div>
                          <p className="font-medium">Комментарии</p>
                          <p className="text-sm text-[var(--fg-muted)]">Модерация комментариев</p>
                        </div>
                        <ArrowRight className="h-5 w-5 ml-auto text-[var(--fg-muted)]" />
                      </CardContent>
                    </Card>
                  </Link>

                  <Link href="/admin/settings">
                    <Card className="card-cyber cursor-pointer hover:border-[var(--accent)] transition-colors">
                      <CardContent className="p-4 flex items-center gap-4">
                        <div className="p-3 rounded-lg bg-cyan-500/10">
                          <Settings className="h-6 w-6 text-cyan-500" />
                        </div>
                        <div>
                          <p className="font-medium">Настройки</p>
                          <p className="text-sm text-[var(--fg-muted)]">Параметры сайта</p>
                        </div>
                        <ArrowRight className="h-5 w-5 ml-auto text-[var(--fg-muted)]" />
                      </CardContent>
                    </Card>
                  </Link>

                  <Link href="/services/crm">
                    <Card className="card-cyber cursor-pointer hover:border-[var(--accent)] transition-colors">
                      <CardContent className="p-4 flex items-center gap-4">
                        <div className="p-3 rounded-lg bg-orange-500/10">
                          <Camera className="h-6 w-6 text-orange-500" />
                        </div>
                        <div>
                          <p className="font-medium">CRM Фотографа</p>
                          <p className="text-sm text-[var(--fg-muted)]">Управление клиентами</p>
                        </div>
                        <ArrowRight className="h-5 w-5 ml-auto text-[var(--fg-muted)]" />
                      </CardContent>
                    </Card>
                  </Link>

                  <Link href="/admin/users">
                    <Card className="card-cyber cursor-pointer hover:border-[var(--accent)] transition-colors">
                      <CardContent className="p-4 flex items-center gap-4">
                        <div className="p-3 rounded-lg bg-red-500/10">
                          <Users className="h-6 w-6 text-red-500" />
                        </div>
                        <div>
                          <p className="font-medium">Пользователи</p>
                          <p className="text-sm text-[var(--fg-muted)]">Управление аккаунтами</p>
                        </div>
                        <ArrowRight className="h-5 w-5 ml-auto text-[var(--fg-muted)]" />
                      </CardContent>
                    </Card>
                  </Link>
                </div>
              </TabsContent>
            )}
          </Tabs>
        </div>
      </main>

      <Footer
        siteName={settings?.siteName || 'ArtNext'}
        footerText={settings?.footerText || ''}
        socialLinks={settings?.socialLinks || {}}
        categories={categories}
        subscription={settings?.subscription}
      />
    </div>
  )
}
