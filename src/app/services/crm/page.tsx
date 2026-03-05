'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Users,
  Calendar,
  CreditCard,
  TrendingUp,
  Plus,
  Search,
  Phone,
  Mail,
  Instagram,
  Send,
  Clock,
  MapPin,
  Camera,
  DollarSign,
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
  Edit,
  Trash2,
  ChevronRight,
  Loader2,
  BarChart3,
  UserPlus,
  FileText,
  UserCircle,
  Link as LinkIcon
} from 'lucide-react'

// Types
interface Client {
  id: string
  name: string
  email: string
  phone: string | null
  instagram: string | null
  telegram: string | null
  notes: string | null
  source: string | null
  status: 'LEAD' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED'
  userId: string | null  // Link to user account
  createdAt: string
  _count?: { shoots: number; payments: number }
  shoots?: Shoot[]
  payments?: Payment[]
  user?: { name: string | null; email: string }  // Linked user info
}

interface Shoot {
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
  notes: string | null
  galleryUrl: string | null
  photosCount: number
  deliveredAt: string | null
  clientId: string
  client?: Client
  payments?: Payment[]
  createdAt: string
}

interface Payment {
  id: string
  amount: number
  type: string
  status: string
  method: string | null
  notes: string | null
  paidAt: string | null
  clientId: string
  shootId: string | null
  client?: Client
  shoot?: Shoot
  createdAt: string
}

interface Stats {
  totalClients: number
  activeClients: number
  upcomingShoots: number
  totalRevenue: number
  pendingPayments: number
  monthlyRevenue: number
  shootsByType: { shootType: string; _count: number }[]
}

// Status colors
const clientStatusColors = {
  LEAD: 'bg-blue-500',
  ACTIVE: 'bg-green-500',
  COMPLETED: 'bg-purple-500',
  ARCHIVED: 'bg-gray-500'
}

const shootStatusColors = {
  INQUIRY: 'bg-gray-500',
  CONFIRMED: 'bg-blue-500',
  SCHEDULED: 'bg-yellow-500',
  COMPLETED: 'bg-green-500',
  DELIVERED: 'bg-purple-500',
  CANCELLED: 'bg-red-500'
}

const paymentStatusColors = {
  PENDING: 'bg-yellow-500',
  PAID: 'bg-green-500',
  PARTIAL: 'bg-orange-500',
  REFUNDED: 'bg-red-500'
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

export default function PhotographerCRMPage() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<Stats | null>(null)
  const [clients, setClients] = useState<Client[]>([])
  const [shoots, setShoots] = useState<Shoot[]>([])
  const [payments, setPayments] = useState<Payment[]>([])
  
  // Search & filters
  const [clientSearch, setClientSearch] = useState('')
  const [shootFilter, setShootFilter] = useState('all')
  
  // Dialogs
  const [showClientDialog, setShowClientDialog] = useState(false)
  const [showShootDialog, setShowShootDialog] = useState(false)
  const [showPaymentDialog, setShowPaymentDialog] = useState(false)
  const [showCreateUserDialog, setShowCreateUserDialog] = useState(false)
  const [editingClient, setEditingClient] = useState<Client | null>(null)
  const [editingShoot, setEditingShoot] = useState<Shoot | null>(null)
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const [clientForUser, setClientForUser] = useState<Client | null>(null)
  const [createUserPassword, setCreateUserPassword] = useState('')
  const [creatingUser, setCreatingUser] = useState(false)
  
  // Forms
  const [clientForm, setClientForm] = useState({
    name: '',
    email: '',
    phone: '',
    instagram: '',
    telegram: '',
    notes: '',
    source: '',
    status: 'LEAD'
  })
  
  const [shootForm, setShootForm] = useState({
    title: '',
    description: '',
    location: '',
    shootDate: '',
    duration: 60,
    shootType: 'PORTRAIT',
    status: 'INQUIRY',
    price: 0,
    deposit: 0,
    notes: '',
    clientId: ''
  })
  
  const [paymentForm, setPaymentForm] = useState({
    amount: 0,
    type: 'DEPOSIT',
    status: 'PENDING',
    method: '',
    notes: '',
    clientId: '',
    shootId: ''
  })

  // Fetch data
  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [statsRes, clientsRes, shootsRes, paymentsRes] = await Promise.all([
        fetch('/api/crm?type=stats'),
        fetch('/api/crm?type=clients'),
        fetch('/api/crm?type=shoots'),
        fetch('/api/crm?type=payments')
      ])
      
      if (statsRes.ok) {
        const data = await statsRes.json()
        setStats(data.stats)
      }
      if (clientsRes.ok) {
        const data = await clientsRes.json()
        setClients(data.clients)
      }
      if (shootsRes.ok) {
        const data = await shootsRes.json()
        setShoots(data.shoots)
      }
      if (paymentsRes.ok) {
        const data = await paymentsRes.json()
        setPayments(data.payments)
      }
    } catch (error) {
      console.error('Error fetching CRM data:', error)
      toast.error('Ошибка загрузки данных')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Client CRUD
  const handleSaveClient = async () => {
    if (!clientForm.name || !clientForm.email) {
      toast.error('Заполните имя и email')
      return
    }

    try {
      const url = '/api/crm'
      const method = editingClient ? 'PUT' : 'POST'
      const body = {
        type: 'client',
        id: editingClient?.id,
        data: clientForm
      }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })

      const data = await res.json()
      
      if (res.ok) {
        toast.success(editingClient ? 'Клиент обновлён' : 'Клиент создан')
        setShowClientDialog(false)
        setEditingClient(null)
        resetClientForm()
        fetchData()
      } else {
        toast.error(data.error || 'Ошибка')
      }
    } catch {
      toast.error('Ошибка сохранения')
    }
  }

  const handleDeleteClient = async (id: string) => {
    if (!confirm('Удалить клиента и все связанные данные?')) return

    try {
      const res = await fetch(`/api/crm?type=client&id=${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Клиент удалён')
        fetchData()
      }
    } catch {
      toast.error('Ошибка удаления')
    }
  }

  const resetClientForm = () => {
    setClientForm({
      name: '',
      email: '',
      phone: '',
      instagram: '',
      telegram: '',
      notes: '',
      source: '',
      status: 'LEAD'
    })
  }

  // Shoot CRUD
  const handleSaveShoot = async () => {
    if (!shootForm.title || !shootForm.clientId || !shootForm.shootDate) {
      toast.error('Заполните название, клиента и дату')
      return
    }

    try {
      const method = editingShoot ? 'PUT' : 'POST'
      const body = {
        type: 'shoot',
        id: editingShoot?.id,
        data: shootForm
      }

      const res = await fetch('/api/crm', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })

      const data = await res.json()
      
      if (res.ok) {
        toast.success(editingShoot ? 'Съёмка обновлена' : 'Съёмка создана')
        setShowShootDialog(false)
        setEditingShoot(null)
        resetShootForm()
        fetchData()
      } else {
        toast.error(data.error || 'Ошибка')
      }
    } catch {
      toast.error('Ошибка сохранения')
    }
  }

  const handleDeleteShoot = async (id: string) => {
    if (!confirm('Удалить съёмку?')) return

    try {
      const res = await fetch(`/api/crm?type=shoot&id=${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Съёмка удалена')
        fetchData()
      }
    } catch {
      toast.error('Ошибка удаления')
    }
  }

  const resetShootForm = () => {
    setShootForm({
      title: '',
      description: '',
      location: '',
      shootDate: '',
      duration: 60,
      shootType: 'PORTRAIT',
      status: 'INQUIRY',
      price: 0,
      deposit: 0,
      notes: '',
      clientId: ''
    })
  }

  // Payment CRUD
  const handleSavePayment = async () => {
    if (!paymentForm.amount || !paymentForm.clientId) {
      toast.error('Заполните сумму и клиента')
      return
    }

    try {
      const res = await fetch('/api/crm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'payment', data: paymentForm })
      })

      const data = await res.json()
      
      if (res.ok) {
        toast.success('Платёж создан')
        setShowPaymentDialog(false)
        resetPaymentForm()
        fetchData()
      } else {
        toast.error(data.error || 'Ошибка')
      }
    } catch {
      toast.error('Ошибка сохранения')
    }
  }

  const resetPaymentForm = () => {
    setPaymentForm({
      amount: 0,
      type: 'DEPOSIT',
      status: 'PENDING',
      method: '',
      notes: '',
      clientId: '',
      shootId: ''
    })
  }

  // Create user account for client
  const handleCreateUserAccount = async () => {
    if (!clientForUser || !createUserPassword) {
      toast.error('Введите пароль')
      return
    }

    if (createUserPassword.length < 6) {
      toast.error('Пароль должен быть не менее 6 символов')
      return
    }

    setCreatingUser(true)
    try {
      const res = await fetch('/api/crm/create-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: clientForUser.id,
          password: createUserPassword
        })
      })

      const data = await res.json()

      if (res.ok) {
        toast.success(data.message)
        setShowCreateUserDialog(false)
        setClientForUser(null)
        setCreateUserPassword('')
        fetchData()
      } else {
        toast.error(data.error || 'Ошибка')
      }
    } catch {
      toast.error('Ошибка создания аккаунта')
    } finally {
      setCreatingUser(false)
    }
  }

  // Format helpers
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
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

  // Filtered data
  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(clientSearch.toLowerCase()) ||
    c.email.toLowerCase().includes(clientSearch.toLowerCase()) ||
    (c.phone && c.phone.includes(clientSearch))
  )

  const filteredShoots = shoots.filter(s => {
    if (shootFilter === 'all') return true
    if (shootFilter === 'upcoming') return new Date(s.shootDate) >= new Date() && s.status !== 'CANCELLED'
    return s.status === shootFilter
  })

  const upcomingShoots = shoots
    .filter(s => new Date(s.shootDate) >= new Date() && s.status !== 'CANCELLED')
    .sort((a, b) => new Date(a.shootDate).getTime() - new Date(b.shootDate).getTime())
    .slice(0, 5)

  return (
    <div className="min-h-screen bg-[var(--bg)] pt-20 pb-8">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Link href="/services">
              <Button variant="ghost" size="sm" className="text-[var(--fg-muted)]">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Назад
              </Button>
            </Link>
            <h1 className="font-display text-2xl font-bold flex items-center gap-2">
              <Camera className="h-6 w-6 text-[var(--accent)]" />
              CRM для фотографа
            </h1>
          </div>
          <Badge variant="outline" className="border-[var(--accent)] text-[var(--accent)]">
            PRO
          </Badge>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-4 mb-6">
            <TabsTrigger value="dashboard" className="gap-2">
              <BarChart3 className="h-4 w-4" />
              Дашборд
            </TabsTrigger>
            <TabsTrigger value="clients" className="gap-2">
              <Users className="h-4 w-4" />
              Клиенты
            </TabsTrigger>
            <TabsTrigger value="shoots" className="gap-2">
              <Calendar className="h-4 w-4" />
              Съёмки
            </TabsTrigger>
            <TabsTrigger value="payments" className="gap-2">
              <CreditCard className="h-4 w-4" />
              Платежи
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-[var(--accent)]" />
              </div>
            ) : (
              <>
                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <Card className="card-cyber">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-green-500/10">
                          <Users className="h-5 w-5 text-green-500" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold">{stats?.totalClients || 0}</p>
                          <p className="text-xs text-[var(--fg-muted)]">Клиентов</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="card-cyber">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-blue-500/10">
                          <Calendar className="h-5 w-5 text-blue-500" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold">{stats?.upcomingShoots || 0}</p>
                          <p className="text-xs text-[var(--fg-muted)]">Предстоящих</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="card-cyber">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-purple-500/10">
                          <DollarSign className="h-5 w-5 text-purple-500" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold">{formatMoney(stats?.monthlyRevenue || 0)}</p>
                          <p className="text-xs text-[var(--fg-muted)]">За месяц</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="card-cyber">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-yellow-500/10">
                          <AlertCircle className="h-5 w-5 text-yellow-500" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold">{formatMoney(stats?.pendingPayments || 0)}</p>
                          <p className="text-xs text-[var(--fg-muted)]">Ожидают</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Upcoming Shoots */}
                  <Card className="card-cyber">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Clock className="h-5 w-5 text-[var(--accent)]" />
                        Ближайшие съёмки
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {upcomingShoots.length === 0 ? (
                        <p className="text-center text-[var(--fg-muted)] py-8">
                          Нет предстоящих съёмок
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {upcomingShoots.map(shoot => (
                            <div 
                              key={shoot.id}
                              className="flex items-center justify-between p-3 rounded-lg bg-[var(--bg-secondary)] hover:bg-[var(--bg-secondary)]/80 cursor-pointer"
                              onClick={() => {
                                setEditingShoot(shoot)
                                setShootForm({
                                  title: shoot.title,
                                  description: shoot.description || '',
                                  location: shoot.location || '',
                                  shootDate: shoot.shootDate.slice(0, 16),
                                  duration: shoot.duration,
                                  shootType: shoot.shootType,
                                  status: shoot.status,
                                  price: shoot.price,
                                  deposit: shoot.deposit,
                                  notes: shoot.notes || '',
                                  clientId: shoot.clientId
                                })
                                setShowShootDialog(true)
                              }}
                            >
                              <div className="flex items-center gap-3">
                                <div className={`w-2 h-2 rounded-full ${shootStatusColors[shoot.status as keyof typeof shootStatusColors]}`} />
                                <div>
                                  <p className="font-medium">{shoot.title}</p>
                                  <p className="text-xs text-[var(--fg-muted)]">
                                    {shoot.client?.name} • {formatDateTime(shoot.shootDate)}
                                  </p>
                                </div>
                              </div>
                              <Badge variant="outline" className="border-[var(--border)]">
                                {shootTypes[shoot.shootType] || shoot.shootType}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Recent Clients */}
                  <Card className="card-cyber">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          <Users className="h-5 w-5 text-[var(--accent)]" />
                          Новые клиенты
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setActiveTab('clients')}
                          className="text-[var(--fg-muted)]"
                        >
                          Все <ChevronRight className="h-4 w-4" />
                        </Button>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {clients.length === 0 ? (
                        <p className="text-center text-[var(--fg-muted)] py-8">
                          Нет клиентов
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {clients.slice(0, 5).map(client => (
                            <div 
                              key={client.id}
                              className="flex items-center justify-between p-3 rounded-lg bg-[var(--bg-secondary)] hover:bg-[var(--bg-secondary)]/80 cursor-pointer"
                              onClick={() => {
                                setSelectedClient(client)
                              }}
                            >
                              <div className="flex items-center gap-3">
                                <div className={`w-2 h-2 rounded-full ${clientStatusColors[client.status]}`} />
                                <div>
                                  <p className="font-medium">{client.name}</p>
                                  <p className="text-xs text-[var(--fg-muted)]">{client.email}</p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-xs text-[var(--fg-muted)]">
                                  {client._count?.shoots || 0} съёмок
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Revenue by Type */}
                {stats?.shootsByType && stats.shootsByType.length > 0 && (
                  <Card className="card-cyber mt-6">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-[var(--accent)]" />
                        Съёмки по типам
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        {stats.shootsByType.map(item => (
                          <div key={item.shootType} className="text-center p-3 rounded-lg bg-[var(--bg-secondary)]">
                            <p className="text-2xl font-bold">{item._count}</p>
                            <p className="text-xs text-[var(--fg-muted)]">
                              {shootTypes[item.shootType] || item.shootType}
                            </p>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </TabsContent>

          {/* Clients Tab */}
          <TabsContent value="clients">
            <div className="flex items-center justify-between mb-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)]" />
                <Input
                  value={clientSearch}
                  onChange={(e) => setClientSearch(e.target.value)}
                  placeholder="Поиск по имени, email или телефону..."
                  className="pl-9 bg-transparent border-[var(--border)]"
                />
              </div>
              <Button
                className="btn-cyber ml-4"
                onClick={() => {
                  resetClientForm()
                  setEditingClient(null)
                  setShowClientDialog(true)
                }}
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Добавить клиента
              </Button>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-[var(--accent)]" />
              </div>
            ) : filteredClients.length === 0 ? (
              <Card className="card-cyber">
                <CardContent className="py-12 text-center">
                  <Users className="h-12 w-12 mx-auto text-[var(--fg-muted)] opacity-50 mb-4" />
                  <p className="text-[var(--fg-muted)]">
                    {clientSearch ? 'Клиенты не найдены' : 'Нет клиентов'}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredClients.map(client => (
                  <Card key={client.id} className="card-cyber">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${clientStatusColors[client.status]}`} />
                          <h3 className="font-medium">{client.name}</h3>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                            onClick={() => {
                              setEditingClient(client)
                              setClientForm({
                                name: client.name,
                                email: client.email,
                                phone: client.phone || '',
                                instagram: client.instagram || '',
                                telegram: client.telegram || '',
                                notes: client.notes || '',
                                source: client.source || '',
                                status: client.status
                              })
                              setShowClientDialog(true)
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-red-500"
                            onClick={() => handleDeleteClient(client.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="space-y-1 text-sm text-[var(--fg-muted)] mb-3">
                        <div className="flex items-center gap-2">
                          <Mail className="h-3 w-3" />
                          <span className="truncate">{client.email}</span>
                        </div>
                        {client.phone && (
                          <div className="flex items-center gap-2">
                            <Phone className="h-3 w-3" />
                            <span>{client.phone}</span>
                          </div>
                        )}
                        {client.instagram && (
                          <div className="flex items-center gap-2">
                            <Instagram className="h-3 w-3" />
                            <span>{client.instagram}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[var(--fg-muted)]">
                          {client._count?.shoots || 0} съёмок
                        </span>
                        <div className="flex items-center gap-2">
                          {client.userId ? (
                            <Badge variant="outline" className="border-green-500 text-green-500 text-xs">
                              <UserCircle className="h-3 w-3 mr-1" />
                              Аккаунт
                            </Badge>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 text-xs text-[var(--accent)] hover:text-[var(--accent)]"
                              onClick={() => {
                                setClientForUser(client)
                                setShowCreateUserDialog(true)
                              }}
                            >
                              <LinkIcon className="h-3 w-3 mr-1" />
                              Создать аккаунт
                            </Button>
                          )}
                          <Badge variant="outline" className="border-[var(--border)]">
                            {client.status}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Shoots Tab */}
          <TabsContent value="shoots">
            <div className="flex items-center justify-between mb-4">
              <div className="flex gap-2">
                <Button
                  variant={shootFilter === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setShootFilter('all')}
                  className={shootFilter === 'all' ? 'btn-cyber' : 'border-[var(--border)]'}
                >
                  Все
                </Button>
                <Button
                  variant={shootFilter === 'upcoming' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setShootFilter('upcoming')}
                  className={shootFilter === 'upcoming' ? 'btn-cyber' : 'border-[var(--border)]'}
                >
                  Предстоящие
                </Button>
                <Button
                  variant={shootFilter === 'COMPLETED' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setShootFilter('COMPLETED')}
                  className={shootFilter === 'COMPLETED' ? 'btn-cyber' : 'border-[var(--border)]'}
                >
                  Завершённые
                </Button>
              </div>
              <Button
                className="btn-cyber"
                onClick={() => {
                  resetShootForm()
                  setEditingShoot(null)
                  setShowShootDialog(true)
                }}
              >
                <Plus className="h-4 w-4 mr-2" />
                Новая съёмка
              </Button>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-[var(--accent)]" />
              </div>
            ) : filteredShoots.length === 0 ? (
              <Card className="card-cyber">
                <CardContent className="py-12 text-center">
                  <Calendar className="h-12 w-12 mx-auto text-[var(--fg-muted)] opacity-50 mb-4" />
                  <p className="text-[var(--fg-muted)]">Нет съёмок</p>
                </CardContent>
              </Card>
            ) : (
              <Card className="card-cyber">
                <CardContent className="p-0">
                  <div className="divide-y divide-[var(--border)]">
                    {filteredShoots.map(shoot => (
                      <div 
                        key={shoot.id}
                        className="flex items-center justify-between p-4 hover:bg-[var(--bg-secondary)] transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-3 h-3 rounded-full ${shootStatusColors[shoot.status as keyof typeof shootStatusColors]}`} />
                          <div>
                            <h3 className="font-medium">{shoot.title}</h3>
                            <div className="flex items-center gap-4 text-sm text-[var(--fg-muted)]">
                              <span>{shoot.client?.name}</span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {formatDateTime(shoot.shootDate)}
                              </span>
                              {shoot.location && (
                                <span className="flex items-center gap-1">
                                  <MapPin className="h-3 w-3" />
                                  {shoot.location}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="font-medium">{formatMoney(shoot.price)}</p>
                            <Badge variant="outline" className="border-[var(--border)]">
                              {shootTypes[shoot.shootType] || shoot.shootType}
                            </Badge>
                          </div>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                              onClick={() => {
                                setEditingShoot(shoot)
                                setShootForm({
                                  title: shoot.title,
                                  description: shoot.description || '',
                                  location: shoot.location || '',
                                  shootDate: shoot.shootDate.slice(0, 16),
                                  duration: shoot.duration,
                                  shootType: shoot.shootType,
                                  status: shoot.status,
                                  price: shoot.price,
                                  deposit: shoot.deposit,
                                  notes: shoot.notes || '',
                                  clientId: shoot.clientId
                                })
                                setShowShootDialog(true)
                              }}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-red-500"
                              onClick={() => handleDeleteShoot(shoot.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Payments Tab */}
          <TabsContent value="payments">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium">История платежей</h2>
              <Button
                className="btn-cyber"
                onClick={() => {
                  resetPaymentForm()
                  setShowPaymentDialog(true)
                }}
              >
                <Plus className="h-4 w-4 mr-2" />
                Новый платёж
              </Button>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-[var(--accent)]" />
              </div>
            ) : payments.length === 0 ? (
              <Card className="card-cyber">
                <CardContent className="py-12 text-center">
                  <CreditCard className="h-12 w-12 mx-auto text-[var(--fg-muted)] opacity-50 mb-4" />
                  <p className="text-[var(--fg-muted)]">Нет платежей</p>
                </CardContent>
              </Card>
            ) : (
              <Card className="card-cyber">
                <CardContent className="p-0">
                  <div className="divide-y divide-[var(--border)]">
                    {payments.map(payment => (
                      <div 
                        key={payment.id}
                        className="flex items-center justify-between p-4 hover:bg-[var(--bg-secondary)] transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-3 h-3 rounded-full ${paymentStatusColors[payment.status as keyof typeof paymentStatusColors]}`} />
                          <div>
                            <p className="font-medium">{formatMoney(payment.amount)}</p>
                            <div className="flex items-center gap-4 text-sm text-[var(--fg-muted)]">
                              <span>{payment.client?.name}</span>
                              <span>{payment.type}</span>
                              {payment.paidAt && (
                                <span>{formatDate(payment.paidAt)}</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="border-[var(--border)]">
                            {payment.status}
                          </Badge>
                          {payment.status === 'PENDING' && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="border-green-500 text-green-500"
                              onClick={async () => {
                                try {
                                  await fetch('/api/crm', {
                                    method: 'PUT',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({
                                      type: 'payment',
                                      id: payment.id,
                                      data: {
                                        ...payment,
                                        status: 'PAID',
                                        paidAt: new Date().toISOString()
                                      }
                                    })
                                  })
                                  toast.success('Платёж отмечен как оплаченный')
                                  fetchData()
                                } catch {
                                  toast.error('Ошибка')
                                }
                              }}
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Оплачен
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Client Dialog */}
      {showClientDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="card-cyber w-full max-w-md">
            <CardHeader>
              <CardTitle>{editingClient ? 'Редактировать клиента' : 'Новый клиент'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm text-[var(--fg-muted)]">Имя *</label>
                <Input
                  value={clientForm.name}
                  onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })}
                  className="mt-1 bg-transparent border-[var(--border)]"
                />
              </div>
              <div>
                <label className="text-sm text-[var(--fg-muted)]">Email *</label>
                <Input
                  type="email"
                  value={clientForm.email}
                  onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })}
                  className="mt-1 bg-transparent border-[var(--border)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-[var(--fg-muted)]">Телефон</label>
                  <Input
                    value={clientForm.phone}
                    onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })}
                    className="mt-1 bg-transparent border-[var(--border)]"
                  />
                </div>
                <div>
                  <label className="text-sm text-[var(--fg-muted)]">Статус</label>
                  <select
                    value={clientForm.status}
                    onChange={(e) => setClientForm({ ...clientForm, status: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-lg"
                  >
                    <option value="LEAD">Лид</option>
                    <option value="ACTIVE">Активный</option>
                    <option value="COMPLETED">Завершён</option>
                    <option value="ARCHIVED">Архив</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-[var(--fg-muted)]">Instagram</label>
                  <Input
                    value={clientForm.instagram}
                    onChange={(e) => setClientForm({ ...clientForm, instagram: e.target.value })}
                    placeholder="@username"
                    className="mt-1 bg-transparent border-[var(--border)]"
                  />
                </div>
                <div>
                  <label className="text-sm text-[var(--fg-muted)]">Telegram</label>
                  <Input
                    value={clientForm.telegram}
                    onChange={(e) => setClientForm({ ...clientForm, telegram: e.target.value })}
                    placeholder="@username"
                    className="mt-1 bg-transparent border-[var(--border)]"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm text-[var(--fg-muted)]">Источник</label>
                <Input
                  value={clientForm.source}
                  onChange={(e) => setClientForm({ ...clientForm, source: e.target.value })}
                  placeholder="Instagram, рекомендация..."
                  className="mt-1 bg-transparent border-[var(--border)]"
                />
              </div>
              <div>
                <label className="text-sm text-[var(--fg-muted)]">Заметки</label>
                <textarea
                  value={clientForm.notes}
                  onChange={(e) => setClientForm({ ...clientForm, notes: e.target.value })}
                  className="mt-1 w-full px-3 py-2 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-lg min-h-[80px] resize-none"
                />
              </div>
              <div className="flex gap-2 pt-4">
                <Button
                  variant="outline"
                  className="flex-1 border-[var(--border)]"
                  onClick={() => {
                    setShowClientDialog(false)
                    setEditingClient(null)
                    resetClientForm()
                  }}
                >
                  Отмена
                </Button>
                <Button className="btn-cyber flex-1" onClick={handleSaveClient}>
                  {editingClient ? 'Сохранить' : 'Создать'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Shoot Dialog */}
      {showShootDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="card-cyber w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>{editingShoot ? 'Редактировать съёмку' : 'Новая съёмка'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm text-[var(--fg-muted)]">Название *</label>
                <Input
                  value={shootForm.title}
                  onChange={(e) => setShootForm({ ...shootForm, title: e.target.value })}
                  placeholder="Портретная съёмка"
                  className="mt-1 bg-transparent border-[var(--border)]"
                />
              </div>
              <div>
                <label className="text-sm text-[var(--fg-muted)]">Клиент *</label>
                <select
                  value={shootForm.clientId}
                  onChange={(e) => setShootForm({ ...shootForm, clientId: e.target.value })}
                  className="mt-1 w-full px-3 py-2 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-lg"
                >
                  <option value="">Выберите клиента</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-[var(--fg-muted)]">Дата и время *</label>
                  <Input
                    type="datetime-local"
                    value={shootForm.shootDate}
                    onChange={(e) => setShootForm({ ...shootForm, shootDate: e.target.value })}
                    className="mt-1 bg-transparent border-[var(--border)]"
                  />
                </div>
                <div>
                  <label className="text-sm text-[var(--fg-muted)]">Длительность (мин)</label>
                  <Input
                    type="number"
                    value={shootForm.duration}
                    onChange={(e) => setShootForm({ ...shootForm, duration: parseInt(e.target.value) || 60 })}
                    className="mt-1 bg-transparent border-[var(--border)]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-[var(--fg-muted)]">Тип съёмки</label>
                  <select
                    value={shootForm.shootType}
                    onChange={(e) => setShootForm({ ...shootForm, shootType: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-lg"
                  >
                    {Object.entries(shootTypes).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm text-[var(--fg-muted)]">Статус</label>
                  <select
                    value={shootForm.status}
                    onChange={(e) => setShootForm({ ...shootForm, status: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-lg"
                  >
                    <option value="INQUIRY">Запрос</option>
                    <option value="CONFIRMED">Подтверждено</option>
                    <option value="SCHEDULED">Запланировано</option>
                    <option value="COMPLETED">Завершено</option>
                    <option value="DELIVERED">Доставлено</option>
                    <option value="CANCELLED">Отменено</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-sm text-[var(--fg-muted)]">Локация</label>
                <Input
                  value={shootForm.location}
                  onChange={(e) => setShootForm({ ...shootForm, location: e.target.value })}
                  placeholder="Студия, парк..."
                  className="mt-1 bg-transparent border-[var(--border)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-[var(--fg-muted)]">Цена (₽)</label>
                  <Input
                    type="number"
                    value={shootForm.price}
                    onChange={(e) => setShootForm({ ...shootForm, price: parseInt(e.target.value) || 0 })}
                    className="mt-1 bg-transparent border-[var(--border)]"
                  />
                </div>
                <div>
                  <label className="text-sm text-[var(--fg-muted)]">Депозит (₽)</label>
                  <Input
                    type="number"
                    value={shootForm.deposit}
                    onChange={(e) => setShootForm({ ...shootForm, deposit: parseInt(e.target.value) || 0 })}
                    className="mt-1 bg-transparent border-[var(--border)]"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm text-[var(--fg-muted)]">Заметки</label>
                <textarea
                  value={shootForm.notes}
                  onChange={(e) => setShootForm({ ...shootForm, notes: e.target.value })}
                  className="mt-1 w-full px-3 py-2 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-lg min-h-[80px] resize-none"
                />
              </div>
              <div className="flex gap-2 pt-4">
                <Button
                  variant="outline"
                  className="flex-1 border-[var(--border)]"
                  onClick={() => {
                    setShowShootDialog(false)
                    setEditingShoot(null)
                    resetShootForm()
                  }}
                >
                  Отмена
                </Button>
                <Button className="btn-cyber flex-1" onClick={handleSaveShoot}>
                  {editingShoot ? 'Сохранить' : 'Создать'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Payment Dialog */}
      {showPaymentDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="card-cyber w-full max-w-md">
            <CardHeader>
              <CardTitle>Новый платёж</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm text-[var(--fg-muted)]">Сумма (₽) *</label>
                <Input
                  type="number"
                  value={paymentForm.amount}
                  onChange={(e) => setPaymentForm({ ...paymentForm, amount: parseInt(e.target.value) || 0 })}
                  className="mt-1 bg-transparent border-[var(--border)]"
                />
              </div>
              <div>
                <label className="text-sm text-[var(--fg-muted)]">Клиент *</label>
                <select
                  value={paymentForm.clientId}
                  onChange={(e) => setPaymentForm({ ...paymentForm, clientId: e.target.value })}
                  className="mt-1 w-full px-3 py-2 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-lg"
                >
                  <option value="">Выберите клиента</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm text-[var(--fg-muted)]">Съёмка</label>
                <select
                  value={paymentForm.shootId}
                  onChange={(e) => setPaymentForm({ ...paymentForm, shootId: e.target.value })}
                  className="mt-1 w-full px-3 py-2 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-lg"
                >
                  <option value="">Без привязки</option>
                  {shoots
                    .filter(s => s.clientId === paymentForm.clientId || !paymentForm.clientId)
                    .map(s => (
                    <option key={s.id} value={s.id}>{s.title}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-[var(--fg-muted)]">Тип</label>
                  <select
                    value={paymentForm.type}
                    onChange={(e) => setPaymentForm({ ...paymentForm, type: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-lg"
                  >
                    <option value="DEPOSIT">Депозит</option>
                    <option value="FULL">Полная оплата</option>
                    <option value="BALANCE">Остаток</option>
                    <option value="EXTRA">Доп. услуги</option>
                    <option value="REFUND">Возврат</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-[var(--fg-muted)]">Статус</label>
                  <select
                    value={paymentForm.status}
                    onChange={(e) => setPaymentForm({ ...paymentForm, status: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-lg"
                  >
                    <option value="PENDING">Ожидает</option>
                    <option value="PAID">Оплачено</option>
                    <option value="PARTIAL">Частично</option>
                    <option value="REFUNDED">Возврат</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-sm text-[var(--fg-muted)]">Способ оплаты</label>
                <select
                  value={paymentForm.method}
                  onChange={(e) => setPaymentForm({ ...paymentForm, method: e.target.value })}
                  className="mt-1 w-full px-3 py-2 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-lg"
                >
                  <option value="">Не указан</option>
                  <option value="cash">Наличные</option>
                  <option value="card">Карта</option>
                  <option value="transfer">Перевод</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-[var(--fg-muted)]">Заметки</label>
                <Input
                  value={paymentForm.notes}
                  onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })}
                  className="mt-1 bg-transparent border-[var(--border)]"
                />
              </div>
              <div className="flex gap-2 pt-4">
                <Button
                  variant="outline"
                  className="flex-1 border-[var(--border)]"
                  onClick={() => {
                    setShowPaymentDialog(false)
                    resetPaymentForm()
                  }}
                >
                  Отмена
                </Button>
                <Button className="btn-cyber flex-1" onClick={handleSavePayment}>
                  Создать
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Create User Dialog */}
      {showCreateUserDialog && clientForUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="card-cyber w-full max-w-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCircle className="h-5 w-5 text-[var(--accent)]" />
                Создать аккаунт для клиента
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-3 rounded-lg bg-[var(--bg-secondary)] text-sm">
                <p><strong>Клиент:</strong> {clientForUser.name}</p>
                <p className="text-[var(--fg-muted)]">{clientForUser.email}</p>
              </div>
              <p className="text-sm text-[var(--fg-muted)]">
                Создайте пароль для доступа клиента к личному кабинету. 
                Клиент сможет видеть свои съёмки, платежи и галереи.
              </p>
              <div>
                <label className="text-sm text-[var(--fg-muted)]">Пароль *</label>
                <Input
                  type="password"
                  value={createUserPassword}
                  onChange={(e) => setCreateUserPassword(e.target.value)}
                  placeholder="Минимум 6 символов"
                  className="mt-1 bg-transparent border-[var(--border)]"
                />
              </div>
              <div className="flex gap-2 pt-4">
                <Button
                  variant="outline"
                  className="flex-1 border-[var(--border)]"
                  onClick={() => {
                    setShowCreateUserDialog(false)
                    setClientForUser(null)
                    setCreateUserPassword('')
                  }}
                >
                  Отмена
                </Button>
                <Button 
                  className="btn-cyber flex-1" 
                  onClick={handleCreateUserAccount}
                  disabled={creatingUser}
                >
                  {creatingUser ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : null}
                  Создать
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
