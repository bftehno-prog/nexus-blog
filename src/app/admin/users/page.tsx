'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import {
  Users,
  Search,
  Plus,
  Edit,
  Trash2,
  Loader2,
  Shield,
  User,
  Mail,
  Phone,
  Calendar,
  FileText,
  Image as ImageIcon,
  X,
  MoreVertical,
  RefreshCw,
  TrendingUp,
  UserCog,
  PenTool,
  Camera,
  UserCircle,
  Crown,
  Eye,
  Lock,
  Unlock,
  CheckCircle,
  AlertCircle,
  Clock,
  Activity,
  BarChart3,
  MessageSquare,
  FolderOpen,
  ChevronDown,
  Send
} from 'lucide-react'

interface UserItem {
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

interface Stats {
  total: number
  admins: number
  editors: number
  authors: number
  photographers: number
  clients: number
  newThisMonth: number
}

const ROLE_CONFIG: Record<string, { 
  label: string; 
  icon: React.ElementType; 
  color: string; 
  bgColor: string;
  borderColor: string;
  description: string;
}> = {
  ADMIN: { 
    label: 'Администратор', 
    icon: Crown, 
    color: 'text-red-400',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/30',
    description: 'Полный доступ ко всему'
  },
  EDITOR: { 
    label: 'Редактор', 
    icon: UserCog, 
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/10',
    borderColor: 'border-purple-500/30',
    description: 'Управление контентом'
  },
  AUTHOR: { 
    label: 'Автор', 
    icon: PenTool, 
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/30',
    description: 'Создание и редактирование постов'
  },
  PHOTOGRAPHER: { 
    label: 'Фотограф', 
    icon: Camera, 
    color: 'text-cyan-400',
    bgColor: 'bg-cyan-500/10',
    borderColor: 'border-cyan-500/30',
    description: 'Доступ к CRM'
  },
  CLIENT: { 
    label: 'Клиент', 
    icon: UserCircle, 
    color: 'text-green-400',
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-500/30',
    description: 'Личный кабинет'
  },
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}

function timeAgo(date: string): string {
  const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000)
  
  if (seconds < 60) return 'только что'
  if (seconds < 3600) return `${Math.floor(seconds / 60)} мин. назад`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} ч. назад`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} дн. назад`
  return formatDate(date)
}

export default function UsersAdminPage() {
  const [loading, setLoading] = useState(true)
  const [users, setUsers] = useState<UserItem[]>([])
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'email' | 'posts'>('date')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  
  // Stats
  const [stats, setStats] = useState<Stats>({
    total: 0,
    admins: 0,
    editors: 0,
    authors: 0,
    photographers: 0,
    clients: 0,
    newThisMonth: 0
  })
  
  // Selection
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  
  // Dialogs
  const [showUserDialog, setShowUserDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showBulkRoleDialog, setShowBulkRoleDialog] = useState(false)
  const [showUserDetails, setShowUserDetails] = useState(false)
  const [detailsUser, setDetailsUser] = useState<UserItem | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'single' | 'bulk'; id?: string } | null>(null)
  const [bulkRole, setBulkRole] = useState('CLIENT')
  
  // Form
  const [editingUser, setEditingUser] = useState<UserItem | null>(null)
  const [saving, setSaving] = useState(false)
  const [userForm, setUserForm] = useState({
    email: '',
    password: '',
    name: '',
    role: 'CLIENT',
    phone: '',
    bio: ''
  })

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/users')
      const data = await res.json()
      
      if (res.ok) {
        const allUsers = data.users as UserItem[]
        const now = new Date()
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
        
        setStats({
          total: allUsers.length,
          admins: allUsers.filter(u => u.role === 'ADMIN').length,
          editors: allUsers.filter(u => u.role === 'EDITOR').length,
          authors: allUsers.filter(u => u.role === 'AUTHOR').length,
          photographers: allUsers.filter(u => u.role === 'PHOTOGRAPHER').length,
          clients: allUsers.filter(u => u.role === 'CLIENT').length,
          newThisMonth: allUsers.filter(u => new Date(u.createdAt) >= startOfMonth).length
        })
      }
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }, [])

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (roleFilter !== 'all') params.set('role', roleFilter)

      const res = await fetch(`/api/admin/users?${params}`)
      const data = await res.json()

      if (res.ok) {
        let fetchedUsers = data.users as UserItem[]
        
        // Client-side sort
        fetchedUsers.sort((a, b) => {
          let comparison = 0
          if (sortBy === 'date') {
            comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          } else if (sortBy === 'name') {
            comparison = (a.name || a.email).localeCompare(b.name || b.email)
          } else if (sortBy === 'email') {
            comparison = a.email.localeCompare(b.email)
          } else if (sortBy === 'posts') {
            comparison = (a._count?.posts || 0) - (b._count?.posts || 0)
          }
          return sortOrder === 'desc' ? -comparison : comparison
        })
        
        setUsers(fetchedUsers)
        setSelectedIds([])
      } else {
        toast.error('Ошибка загрузки пользователей')
      }
    } catch {
      toast.error('Ошибка загрузки')
    } finally {
      setLoading(false)
    }
  }, [search, roleFilter, sortBy, sortOrder])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const handleSaveUser = async () => {
    if (!userForm.email) {
      toast.error('Email обязателен')
      return
    }

    if (!editingUser && !userForm.password) {
      toast.error('Пароль обязателен для нового пользователя')
      return
    }

    if (userForm.password && userForm.password.length < 6) {
      toast.error('Пароль должен быть не менее 6 символов')
      return
    }

    setSaving(true)
    try {
      if (editingUser) {
        const res = await fetch('/api/admin/users', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: editingUser.id,
            name: userForm.name,
            role: userForm.role,
            phone: userForm.phone,
            bio: userForm.bio,
            password: userForm.password || undefined
          })
        })

        const data = await res.json()
        if (res.ok) {
          toast.success('Пользователь обновлён')
          closeDialog()
          resetForm()
          fetchUsers()
          fetchStats()
        } else {
          toast.error(data.error || 'Ошибка')
        }
      } else {
        const res = await fetch('/api/admin/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(userForm)
        })

        const data = await res.json()
        if (res.ok) {
          toast.success('Пользователь создан')
          closeDialog()
          resetForm()
          fetchUsers()
          fetchStats()
        } else {
          toast.error(data.error || 'Ошибка')
        }
      }
    } catch {
      toast.error('Ошибка сохранения')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    
    try {
      if (deleteTarget.type === 'single' && deleteTarget.id) {
        const res = await fetch(`/api/admin/users?id=${deleteTarget.id}`, { method: 'DELETE' })
        const data = await res.json()
        if (res.ok) {
          toast.success('Пользователь удалён')
        } else {
          toast.error(data.error || 'Ошибка')
        }
      } else if (deleteTarget.type === 'bulk' && selectedIds.length > 0) {
        let deleted = 0
        let failed = 0
        
        for (const id of selectedIds) {
          const res = await fetch(`/api/admin/users?id=${id}`, { method: 'DELETE' })
          if (res.ok) deleted++
          else failed++
        }
        
        if (deleted > 0) toast.success(`Удалено ${deleted} пользователей`)
        if (failed > 0) toast.error(`Не удалось удалить ${failed} пользователей`)
        setSelectedIds([])
      }
      
      fetchUsers()
      fetchStats()
    } catch {
      toast.error('Ошибка удаления')
    } finally {
      setShowDeleteDialog(false)
      setDeleteTarget(null)
    }
  }

  const handleBulkRoleChange = async () => {
    if (selectedIds.length === 0) return
    
    try {
      let updated = 0
      
      for (const id of selectedIds) {
        const res = await fetch('/api/admin/users', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id, role: bulkRole })
        })
        if (res.ok) updated++
      }
      
      toast.success(`Роль изменена для ${updated} пользователей`)
      setSelectedIds([])
      setShowBulkRoleDialog(false)
      fetchUsers()
      fetchStats()
    } catch {
      toast.error('Ошибка изменения роли')
    }
  }

  const closeDialog = useCallback(() => {
    setShowUserDialog(false)
    setEditingUser(null)
  }, [])

  const resetForm = () => {
    setUserForm({
      email: '',
      password: '',
      name: '',
      role: 'CLIENT',
      phone: '',
      bio: ''
    })
  }

  const openEditDialog = (user: UserItem) => {
    setEditingUser(user)
    setUserForm({
      email: user.email,
      password: '',
      name: user.name || '',
      role: user.role,
      phone: user.phone || '',
      bio: user.bio || ''
    })
    setShowUserDialog(true)
  }

  const openDetailsDialog = (user: UserItem) => {
    setDetailsUser(user)
    setShowUserDetails(true)
  }

  const toggleSelectAll = () => {
    if (selectedIds.length === users.length) {
      setSelectedIds([])
    } else {
      setSelectedIds(users.map(u => u.id))
    }
  }

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  // Role stats for cards
  const roleStats = useMemo(() => [
    { key: 'all', label: 'Все', count: stats.total, icon: Users, color: 'text-[var(--accent)]', bgColor: 'bg-[var(--accent)]/10' },
    { key: 'ADMIN', label: 'Админы', count: stats.admins, ...ROLE_CONFIG.ADMIN },
    { key: 'EDITOR', label: 'Редакторы', count: stats.editors, ...ROLE_CONFIG.EDITOR },
    { key: 'AUTHOR', label: 'Авторы', count: stats.authors, ...ROLE_CONFIG.AUTHOR },
    { key: 'PHOTOGRAPHER', label: 'Фотографы', count: stats.photographers, ...ROLE_CONFIG.PHOTOGRAPHER },
    { key: 'CLIENT', label: 'Клиенты', count: stats.clients, ...ROLE_CONFIG.CLIENT },
  ], [stats])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/admin">
            <Button variant="ghost" size="sm" className="text-[var(--fg-muted)]">
              ← Назад
            </Button>
          </Link>
          <div>
            <h1 className="font-display text-2xl font-bold flex items-center gap-2">
              <Users className="h-6 w-6 text-[var(--accent)]" />
              Пользователи
            </h1>
            <p className="text-[var(--fg-muted)] text-sm">
              Управление аккаунтами и ролями
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => { fetchUsers(); fetchStats() }}
            className="border-[var(--border)]"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button
            className="btn-cyber"
            onClick={() => {
              resetForm()
              setEditingUser(null)
              setShowUserDialog(true)
            }}
          >
            <Plus className="h-4 w-4 mr-2" />
            Добавить
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {/* Main Stats */}
        <Card className="card-cyber">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[var(--accent)]/10 flex items-center justify-center">
                <Users className="h-4 w-4 text-[var(--accent)]" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.total}</p>
                <p className="text-xs text-[var(--fg-muted)]">Всего</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="card-cyber">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                <TrendingUp className="h-4 w-4 text-yellow-400" />
              </div>
              <div>
                <p className="text-xl font-bold text-yellow-400">{stats.newThisMonth}</p>
                <p className="text-xs text-[var(--fg-muted)]">За месяц</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Role Stats */}
        {roleStats.slice(1).map((role) => {
          const Icon = role.icon
          return (
            <Card 
              key={role.key}
              className={cn(
                "card-cyber cursor-pointer transition-all",
                roleFilter === role.key && "border-[var(--accent)]"
              )}
              onClick={() => setRoleFilter(roleFilter === role.key ? 'all' : role.key)}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center", role.bgColor)}>
                    <Icon className={cn("h-4 w-4", role.color)} />
                  </div>
                  <div>
                    <p className={cn("text-xl font-bold", role.color)}>{role.count}</p>
                    <p className="text-xs text-[var(--fg-muted)]">{role.label}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Filters */}
      <Card className="card-cyber">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск по имени или email..."
                className="pl-9 bg-transparent border-[var(--border)]"
              />
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="border-[var(--border)]">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Сортировка: {sortBy === 'date' ? 'Дата' : sortBy === 'name' ? 'Имя' : sortBy === 'email' ? 'Email' : 'Посты'}
                  <ChevronDown className="h-4 w-4 ml-2" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-[var(--bg)] border-[var(--border)]">
                <DropdownMenuItem onClick={() => { setSortBy('date'); setSortOrder('desc') }}>
                  <Clock className="h-4 w-4 mr-2" /> Новые первые
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => { setSortBy('date'); setSortOrder('asc') }}>
                  <Clock className="h-4 w-4 mr-2" /> Старые первые
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => { setSortBy('name'); setSortOrder('asc') }}>
                  По имени (А-Я)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => { setSortBy('name'); setSortOrder('desc') }}>
                  По имени (Я-А)
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => { setSortBy('email'); setSortOrder('asc') }}>
                  По email (А-Я)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => { setSortBy('posts'); setSortOrder('desc') }}>
                  По количеству постов
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            
            {roleFilter !== 'all' && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setRoleFilter('all')}
                className="border-[var(--border)] text-[var(--fg-muted)]"
              >
                <X className="h-4 w-4 mr-1" />
                Сбросить фильтр
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {selectedIds.length > 0 && (
        <div className="flex items-center gap-3 p-4 bg-[var(--bg-secondary)] rounded-lg border border-[var(--accent)]">
          <Badge variant="outline" className="border-[var(--accent)] text-[var(--accent)]">
            {selectedIds.length} выбрано
          </Badge>
          <Button
            variant="outline"
            size="sm"
            className="border-[var(--border)]"
            onClick={() => setShowBulkRoleDialog(true)}
          >
            <UserCog className="h-4 w-4 mr-1" />
            Изменить роль
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="border-red-500 text-red-500 hover:bg-red-500/10"
            onClick={() => {
              setDeleteTarget({ type: 'bulk' })
              setShowDeleteDialog(true)
            }}
          >
            <Trash2 className="h-4 w-4 mr-1" />
            Удалить
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelectedIds([])}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Users List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--accent)]" />
        </div>
      ) : users.length === 0 ? (
        <Card className="card-cyber">
          <CardContent className="py-12 text-center">
            <Users className="h-12 w-12 mx-auto text-[var(--fg-muted)] opacity-50 mb-4" />
            <p className="text-[var(--fg-muted)]">
              {search || roleFilter !== 'all' ? 'Пользователи не найдены' : 'Нет пользователей'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="card-cyber overflow-hidden">
          {/* Select All Header */}
          <div className="flex items-center gap-3 px-4 py-3 bg-[var(--bg-secondary)] border-b border-[var(--border)]">
            <input
              type="checkbox"
              checked={selectedIds.length === users.length && users.length > 0}
              onChange={toggleSelectAll}
              className="w-4 h-4 rounded border-[var(--border)] accent-[var(--accent)]"
            />
            <span className="text-sm text-[var(--fg-muted)]">Выбрать все на странице</span>
            <span className="text-xs text-[var(--fg-muted)] ml-auto">
              {users.length} пользователей
            </span>
          </div>
          
          <div className="divide-y divide-[var(--border)]">
            {users.map((user) => {
              const roleConfig = ROLE_CONFIG[user.role] || ROLE_CONFIG.CLIENT
              const RoleIcon = roleConfig.icon
              const isSelected = selectedIds.includes(user.id)
              
              return (
                <div
                  key={user.id}
                  className={cn(
                    "flex items-center justify-between p-4 hover:bg-[var(--bg-secondary)] transition-colors",
                    isSelected && "bg-[var(--accent)]/5"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelect(user.id)}
                      className="w-4 h-4 rounded border-[var(--border)] accent-[var(--accent)]"
                    />
                    
                    {/* Avatar */}
                    <div className="relative">
                      {user.avatar ? (
                        <Image
                          src={user.avatar}
                          alt={user.name || user.email}
                          width={44}
                          height={44}
                          className="rounded-full border-2 border-[var(--border)]"
                        />
                      ) : (
                        <div className={cn(
                          "w-11 h-11 rounded-full flex items-center justify-center border-2",
                          roleConfig.bgColor,
                          roleConfig.borderColor
                        )}>
                          <span className={cn("text-sm font-bold", roleConfig.color)}>
                            {(user.name || user.email)[0]?.toUpperCase()}
                          </span>
                        </div>
                      )}
                      <div className={cn(
                        "absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center border-2 border-[var(--bg)]",
                        roleConfig.bgColor
                      )}>
                        <RoleIcon className={cn("h-3 w-3", roleConfig.color)} />
                      </div>
                    </div>
                    
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium truncate">{user.name || 'Без имени'}</p>
                        <Badge 
                          variant="outline" 
                          className={cn("text-xs", roleConfig.bgColor, roleConfig.color, roleConfig.borderColor)}
                        >
                          {roleConfig.label}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-[var(--fg-muted)] flex-wrap">
                        <span className="flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {user.email}
                        </span>
                        {user.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {user.phone}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-xs text-[var(--fg-muted)] mt-1">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {timeAgo(user.createdAt)}
                        </span>
                        {user._count && (
                          <>
                            <span className="flex items-center gap-1">
                              <FileText className="h-3 w-3" />
                              {user._count.posts} постов
                            </span>
                            <span className="flex items-center gap-1">
                              <MessageSquare className="h-3 w-3" />
                              {user._count.comments} комм.
                            </span>
                            <span className="flex items-center gap-1">
                              <ImageIcon className="h-3 w-3" />
                              {user._count.media} медиа
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {/* Actions */}
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => openDetailsDialog(user)}
                      title="Подробнее"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => openEditDialog(user)}
                      title="Редактировать"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-red-500"
                      onClick={() => {
                        setDeleteTarget({ type: 'single', id: user.id })
                        setShowDeleteDialog(true)
                      }}
                      disabled={!!user._count?.posts && user._count.posts > 0}
                      title={user._count?.posts && user._count.posts > 0 ? 'Невозможно удалить' : 'Удалить'}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {/* User Dialog */}
      <Dialog open={showUserDialog} onOpenChange={setShowUserDialog}>
        <DialogContent className="bg-[var(--bg)] border-[var(--border)] max-w-md max-h-[90vh] flex flex-col">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle className="font-display flex items-center gap-2">
              {editingUser ? (
                <>
                  <Edit className="h-5 w-5 text-[var(--accent)]" />
                  Редактировать пользователя
                </>
              ) : (
                <>
                  <Plus className="h-5 w-5 text-[var(--accent)]" />
                  Новый пользователь
                </>
              )}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4 overflow-y-auto flex-1">
            <div>
              <label className="text-sm text-[var(--fg-muted)]">Email *</label>
              <Input
                type="email"
                value={userForm.email}
                onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                placeholder="user@example.com"
                className="mt-1 bg-transparent border-[var(--border)]"
                disabled={!!editingUser}
              />
            </div>
            <div>
              <label className="text-sm text-[var(--fg-muted)]">
                Пароль {editingUser && '(оставьте пустым, чтобы не менять)'}
              </label>
              <Input
                type="password"
                value={userForm.password}
                onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                placeholder="Минимум 6 символов"
                className="mt-1 bg-transparent border-[var(--border)]"
              />
            </div>
            <div>
              <label className="text-sm text-[var(--fg-muted)]">Имя</label>
              <Input
                value={userForm.name}
                onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                placeholder="Иван Иванов"
                className="mt-1 bg-transparent border-[var(--border)]"
              />
            </div>
            <div>
              <label className="text-sm text-[var(--fg-muted)]">Роль</label>
              <select
                value={userForm.role}
                onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                className="mt-1 w-full px-3 py-2 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-lg"
              >
                {Object.entries(ROLE_CONFIG).map(([key, config]) => (
                  <option key={key} value={key}>{config.label}</option>
                ))}
              </select>
              <p className="text-xs text-[var(--fg-muted)] mt-1">
                {ROLE_CONFIG[userForm.role]?.description}
              </p>
            </div>
            <div>
              <label className="text-sm text-[var(--fg-muted)]">Телефон</label>
              <Input
                value={userForm.phone}
                onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })}
                placeholder="+7 999 123-45-67"
                className="mt-1 bg-transparent border-[var(--border)]"
              />
            </div>
            <div>
              <label className="text-sm text-[var(--fg-muted)]">О себе</label>
              <Textarea
                value={userForm.bio}
                onChange={(e) => setUserForm({ ...userForm, bio: e.target.value })}
                placeholder="Краткое описание..."
                className="mt-1 bg-transparent border-[var(--border)] min-h-[80px] resize-none"
              />
            </div>
          </div>
          <DialogFooter className="flex-shrink-0">
            <Button
              variant="outline"
              onClick={closeDialog}
              className="border-[var(--border)]"
            >
              Отмена
            </Button>
            <Button
              className="btn-cyber"
              onClick={handleSaveUser}
              disabled={saving}
            >
              {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
              {editingUser ? 'Сохранить' : 'Создать'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* User Details Dialog */}
      <Dialog open={showUserDetails} onOpenChange={setShowUserDetails}>
        <DialogContent className="bg-[var(--bg)] border-[var(--border)] max-w-lg max-h-[90vh] flex flex-col">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle className="font-display flex items-center gap-2">
              <User className="h-5 w-5 text-[var(--accent)]" />
              Информация о пользователе
            </DialogTitle>
          </DialogHeader>
          {detailsUser && (
            <div className="space-y-6 py-4 overflow-y-auto flex-1">
              {/* User Header */}
              <div className="flex items-center gap-4">
                {detailsUser.avatar ? (
                  <Image
                    src={detailsUser.avatar}
                    alt={detailsUser.name || detailsUser.email}
                    width={64}
                    height={64}
                    className="rounded-full border-2 border-[var(--border)]"
                  />
                ) : (
                  <div className={cn(
                    "w-16 h-16 rounded-full flex items-center justify-center border-2",
                    ROLE_CONFIG[detailsUser.role]?.bgColor || 'bg-[var(--bg-secondary)]',
                    ROLE_CONFIG[detailsUser.role]?.borderColor || 'border-[var(--border)]'
                  )}>
                    <span className={cn(
                      "text-xl font-bold",
                      ROLE_CONFIG[detailsUser.role]?.color || 'text-[var(--fg-muted)]'
                    )}>
                      {(detailsUser.name || detailsUser.email)[0]?.toUpperCase()}
                    </span>
                  </div>
                )}
                <div>
                  <p className="font-medium text-lg">{detailsUser.name || 'Без имени'}</p>
                  <p className="text-sm text-[var(--fg-muted)]">{detailsUser.email}</p>
                  <Badge 
                    variant="outline" 
                    className={cn(
                      "mt-1",
                      ROLE_CONFIG[detailsUser.role]?.bgColor,
                      ROLE_CONFIG[detailsUser.role]?.color,
                      ROLE_CONFIG[detailsUser.role]?.borderColor
                    )}
                  >
                    {ROLE_CONFIG[detailsUser.role]?.label || detailsUser.role}
                  </Badge>
                </div>
              </div>
              
              {/* Stats Grid */}
              <div className="grid grid-cols-4 gap-3">
                <Card className="card-cyber">
                  <CardContent className="p-3 text-center">
                    <FileText className="h-5 w-5 mx-auto text-blue-400 mb-1" />
                    <p className="text-lg font-bold">{detailsUser._count?.posts || 0}</p>
                    <p className="text-xs text-[var(--fg-muted)]">Постов</p>
                  </CardContent>
                </Card>
                <Card className="card-cyber">
                  <CardContent className="p-3 text-center">
                    <MessageSquare className="h-5 w-5 mx-auto text-green-400 mb-1" />
                    <p className="text-lg font-bold">{detailsUser._count?.comments || 0}</p>
                    <p className="text-xs text-[var(--fg-muted)]">Комм.</p>
                  </CardContent>
                </Card>
                <Card className="card-cyber">
                  <CardContent className="p-3 text-center">
                    <ImageIcon className="h-5 w-5 mx-auto text-purple-400 mb-1" />
                    <p className="text-lg font-bold">{detailsUser._count?.media || 0}</p>
                    <p className="text-xs text-[var(--fg-muted)]">Медиа</p>
                  </CardContent>
                </Card>
                <Card className="card-cyber">
                  <CardContent className="p-3 text-center">
                    <Users className="h-5 w-5 mx-auto text-cyan-400 mb-1" />
                    <p className="text-lg font-bold">{detailsUser._count?.photoClients || 0}</p>
                    <p className="text-xs text-[var(--fg-muted)]">Клиентов</p>
                  </CardContent>
                </Card>
              </div>
              
              {/* Details */}
              <div className="space-y-3">
                {detailsUser.phone && (
                  <div className="flex items-center gap-3 p-3 bg-[var(--bg-secondary)] rounded-lg">
                    <Phone className="h-4 w-4 text-[var(--fg-muted)]" />
                    <span>{detailsUser.phone}</span>
                  </div>
                )}
                
                <div className="flex items-center gap-3 p-3 bg-[var(--bg-secondary)] rounded-lg">
                  <Mail className="h-4 w-4 text-[var(--fg-muted)]" />
                  <span>{detailsUser.email}</span>
                </div>
                
                <div className="flex items-center gap-3 p-3 bg-[var(--bg-secondary)] rounded-lg">
                  <Calendar className="h-4 w-4 text-[var(--fg-muted)]" />
                  <span>Зарегистрирован: {formatDate(detailsUser.createdAt)}</span>
                </div>
                
                {detailsUser.bio && (
                  <div className="p-3 bg-[var(--bg-secondary)] rounded-lg">
                    <p className="text-xs text-[var(--fg-muted)] mb-1">О себе:</p>
                    <p className="text-sm">{detailsUser.bio}</p>
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter className="flex-shrink-0">
            <Button
              variant="outline"
              onClick={() => setShowUserDetails(false)}
              className="border-[var(--border)]"
            >
              Закрыть
            </Button>
            <Button
              className="btn-cyber"
              onClick={() => {
                setShowUserDetails(false)
                if (detailsUser) openEditDialog(detailsUser)
              }}
            >
              <Edit className="h-4 w-4 mr-2" />
              Редактировать
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Role Change Dialog */}
      <Dialog open={showBulkRoleDialog} onOpenChange={setShowBulkRoleDialog}>
        <DialogContent className="bg-[var(--bg)] border-[var(--border)] max-w-sm max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              <UserCog className="h-5 w-5 text-[var(--accent)]" />
              Изменить роль
            </DialogTitle>
            <DialogDescription>
              Выберите новую роль для {selectedIds.length} пользователей
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <select
              value={bulkRole}
              onChange={(e) => setBulkRole(e.target.value)}
              className="w-full px-3 py-2 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-lg"
            >
              {Object.entries(ROLE_CONFIG).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowBulkRoleDialog(false)}
              className="border-[var(--border)]"
            >
              Отмена
            </Button>
            <Button className="btn-cyber" onClick={handleBulkRoleChange}>
              Применить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="bg-[var(--bg)] border-[var(--border)]">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-red-500" />
              {deleteTarget?.type === 'bulk' 
                ? `Удалить ${selectedIds.length} пользователей?` 
                : 'Удалить пользователя?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              Это действие <span className="text-red-400">нельзя отменить</span>. 
              {deleteTarget?.type === 'bulk' 
                ? ' Пользователи без постов будут удалены.'
                : ' Пользователь будет удалён безвозвратно.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-[var(--border)]">Отмена</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Удалить
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
