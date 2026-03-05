'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import Link from 'next/link'
import { 
  Users, 
  Loader2, 
  Search, 
  Trash2, 
  Mail, 
  Download,
  UserPlus,
  Check,
  X,
  RefreshCw,
  Globe,
  Settings,
  Shield,
  Filter,
  SortAsc,
  SortDesc,
  Calendar,
  TrendingUp,
  UserCheck,
  UserX,
  MoreVertical,
  CheckCircle,
  XCircle,
  Send,
  FileText,
  Clock,
  ChevronDown
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface Subscriber {
  id: string
  email: string
  name: string | null
  active: boolean
  source: string
  createdAt: string
}

interface Stats {
  total: number
  active: number
  inactive: number
  newThisMonth: number
  bySource: Record<string, number>
}

const SOURCE_CONFIG: Record<string, { label: string; icon: React.ElementType; color: string }> = {
  website: { label: 'Сайт', icon: Globe, color: 'text-blue-400' },
  admin: { label: 'Админ', icon: Shield, color: 'text-purple-400' },
  api: { label: 'API', icon: Settings, color: 'text-green-400' },
  import: { label: 'Импорт', icon: Download, color: 'text-orange-400' },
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

export default function SubscribersAdminPage() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({
    totalItems: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false
  })
  
  // Filters & Sort
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'inactive'>('all')
  const [sourceFilter, setSourceFilter] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'date' | 'email' | 'name'>('date')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  
  // Stats
  const [stats, setStats] = useState<Stats>({
    total: 0,
    active: 0,
    inactive: 0,
    newThisMonth: 0,
    bySource: {}
  })
  
  // Selection
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  
  // Dialogs
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showExportDialog, setShowExportDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'single' | 'bulk'; id?: string } | null>(null)
  
  // Add form
  const [newEmail, setNewEmail] = useState('')
  const [newName, setNewName] = useState('')
  const [adding, setAdding] = useState(false)
  
  // Export options
  const [exportOptions, setExportOptions] = useState({
    filter: 'active' as 'all' | 'active' | 'inactive',
    format: 'csv' as 'csv' | 'json'
  })

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch('/api/subscribers?perPage=1000')
      const data = await res.json()
      
      if (data.success) {
        const allSubscribers = data.data.subscribers as Subscriber[]
        const now = new Date()
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
        
        const bySource: Record<string, number> = {}
        allSubscribers.forEach(s => {
          bySource[s.source] = (bySource[s.source] || 0) + 1
        })
        
        setStats({
          total: allSubscribers.length,
          active: allSubscribers.filter(s => s.active).length,
          inactive: allSubscribers.filter(s => !s.active).length,
          newThisMonth: allSubscribers.filter(s => new Date(s.createdAt) >= startOfMonth).length,
          bySource
        })
      }
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }, [])

  const fetchSubscribers = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', page.toString())
      if (search) params.set('search', search)
      if (activeFilter !== 'all') params.set('active', activeFilter === 'active' ? 'true' : 'false')
      
      const res = await fetch(`/api/subscribers?${params.toString()}`)
      const data = await res.json()
      
      if (data.success) {
        let fetchedSubscribers = data.data.subscribers as Subscriber[]
        
        // Client-side source filter
        if (sourceFilter !== 'all') {
          fetchedSubscribers = fetchedSubscribers.filter(s => s.source === sourceFilter)
        }
        
        // Client-side sort
        fetchedSubscribers.sort((a, b) => {
          let comparison = 0
          if (sortBy === 'date') {
            comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          } else if (sortBy === 'email') {
            comparison = a.email.localeCompare(b.email)
          } else if (sortBy === 'name') {
            comparison = (a.name || '').localeCompare(b.name || '')
          }
          return sortOrder === 'desc' ? -comparison : comparison
        })
        
        setSubscribers(fetchedSubscribers)
        setPagination(data.data.pagination)
        setSelectedIds([])
      }
    } catch (error) {
      console.error('Error fetching subscribers:', error)
      toast.error('Ошибка загрузки подписчиков')
    } finally {
      setLoading(false)
    }
  }, [page, search, activeFilter, sourceFilter, sortBy, sortOrder])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  useEffect(() => {
    fetchSubscribers()
  }, [fetchSubscribers])

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [search])

  const handleDelete = async () => {
    if (!deleteTarget) return
    
    try {
      if (deleteTarget.type === 'single' && deleteTarget.id) {
        const res = await fetch(`/api/subscribers/${deleteTarget.id}`, { method: 'DELETE' })
        const data = await res.json()
        if (data.success) {
          toast.success('Подписчик удалён')
        }
      } else if (deleteTarget.type === 'bulk' && selectedIds.length > 0) {
        await Promise.all(selectedIds.map(id => 
          fetch(`/api/subscribers/${id}`, { method: 'DELETE' })
        ))
        toast.success(`Удалено ${selectedIds.length} подписчиков`)
        setSelectedIds([])
      }
      
      fetchSubscribers()
      fetchStats()
    } catch (error) {
      toast.error('Ошибка удаления')
    } finally {
      setShowDeleteDialog(false)
      setDeleteTarget(null)
    }
  }

  const handleToggleActive = async (id: string, currentActive: boolean) => {
    try {
      const res = await fetch(`/api/subscribers/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !currentActive })
      })

      const data = await res.json()

      if (data.success) {
        toast.success(currentActive ? 'Подписчик деактивирован' : 'Подписчик активирован')
        fetchSubscribers()
        fetchStats()
      }
    } catch (error) {
      toast.error('Ошибка')
    }
  }

  const handleBulkToggleActive = async (active: boolean) => {
    if (selectedIds.length === 0) return
    
    try {
      await Promise.all(selectedIds.map(id => 
        fetch(`/api/subscribers/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ active })
        })
      ))
      
      toast.success(`${selectedIds.length} подписчиков ${active ? 'активировано' : 'деактивировано'}`)
      setSelectedIds([])
      fetchSubscribers()
      fetchStats()
    } catch (error) {
      toast.error('Ошибка')
    }
  }

  const handleAdd = async () => {
    if (!newEmail) {
      toast.error('Email обязателен')
      return
    }
    
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
      toast.error('Некорректный email')
      return
    }

    setAdding(true)
    try {
      const res = await fetch('/api/subscribers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newEmail, name: newName || null, source: 'admin' })
      })

      const data = await res.json()

      if (data.success) {
        toast.success('Подписчик добавлен')
        setShowAddDialog(false)
        setNewEmail('')
        setNewName('')
        fetchSubscribers()
        fetchStats()
      } else {
        toast.error(data.error || 'Ошибка добавления')
      }
    } catch (error) {
      toast.error('Ошибка добавления')
    } finally {
      setAdding(false)
    }
  }

  const handleExport = () => {
    let dataToExport = subscribers
    
    if (exportOptions.filter === 'active') {
      dataToExport = subscribers.filter(s => s.active)
    } else if (exportOptions.filter === 'inactive') {
      dataToExport = subscribers.filter(s => !s.active)
    }
    
    let content: string
    let filename: string
    let mimeType: string
    
    if (exportOptions.format === 'csv') {
      const header = 'email,name,source,status,created_at\n'
      const rows = dataToExport.map(s => 
        `${s.email},"${s.name || ''}",${s.source},${s.active ? 'active' : 'inactive'},${s.createdAt}`
      ).join('\n')
      content = header + rows
      filename = `subscribers-${new Date().toISOString().split('T')[0]}.csv`
      mimeType = 'text/csv'
    } else {
      content = JSON.stringify(dataToExport, null, 2)
      filename = `subscribers-${new Date().toISOString().split('T')[0]}.json`
      mimeType = 'application/json'
    }
    
    const blob = new Blob([content], { type: mimeType })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
    
    toast.success(`Экспортировано ${dataToExport.length} подписчиков`)
    setShowExportDialog(false)
  }

  const toggleSelectAll = () => {
    if (selectedIds.length === subscribers.length) {
      setSelectedIds([])
    } else {
      setSelectedIds(subscribers.map(s => s.id))
    }
  }

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  // Filtered stats for display
  const availableSources = useMemo(() => {
    return Object.keys(stats.bySource)
  }, [stats.bySource])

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
              Подписчики
            </h1>
            <p className="text-[var(--fg-muted)] text-sm">
              Управление email-подписчиками
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowExportDialog(true)}
            className="border-[var(--border)]"
          >
            <Download className="h-4 w-4 mr-2" />
            Экспорт
          </Button>
          <Button
            className="btn-cyber"
            size="sm"
            onClick={() => setShowAddDialog(true)}
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Добавить
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="card-cyber">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[var(--accent)]/10 flex items-center justify-center">
                <Users className="h-5 w-5 text-[var(--accent)]" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-xs text-[var(--fg-muted)]">Всего</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="card-cyber">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                <UserCheck className="h-5 w-5 text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-green-400">{stats.active}</p>
                <p className="text-xs text-[var(--fg-muted)]">Активных</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="card-cyber">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center">
                <UserX className="h-5 w-5 text-red-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-red-400">{stats.inactive}</p>
                <p className="text-xs text-[var(--fg-muted)]">Неактивных</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="card-cyber">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-yellow-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-yellow-400">{stats.newThisMonth}</p>
                <p className="text-xs text-[var(--fg-muted)]">За месяц</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Source Stats */}
      {availableSources.length > 0 && (
        <Card className="card-cyber">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-[var(--fg-muted)]">
              По источникам
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {availableSources.map(source => {
                const config = SOURCE_CONFIG[source] || { label: source, icon: Globe, color: 'text-gray-400' }
                const Icon = config.icon
                const count = stats.bySource[source] || 0
                const percentage = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0
                
                return (
                  <div 
                    key={source}
                    className={cn(
                      "flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors cursor-pointer",
                      sourceFilter === source 
                        ? "border-[var(--accent)] bg-[var(--accent)]/10" 
                        : "border-[var(--border)] hover:border-[var(--accent)]/50"
                    )}
                    onClick={() => {
                      setSourceFilter(sourceFilter === source ? 'all' : source)
                      setPage(1)
                    }}
                  >
                    <Icon className={cn("h-4 w-4", config.color)} />
                    <span className="text-sm">{config.label}</span>
                    <Badge variant="outline" className="text-xs">
                      {count}
                    </Badge>
                    <span className="text-xs text-[var(--fg-muted)]">({percentage}%)</span>
                  </div>
                )
              })}
              {sourceFilter !== 'all' && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSourceFilter('all')}
                  className="text-xs text-[var(--fg-muted)]"
                >
                  Сбросить фильтр
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters & Search */}
      <Card className="card-cyber">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск по email или имени..."
                className="pl-9 bg-transparent border-[var(--border)]"
              />
            </div>
            
            {/* Status Filter */}
            <div className="flex gap-2">
              <Button
                variant={activeFilter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => { setActiveFilter('all'); setPage(1) }}
                className={activeFilter === 'all' ? 'btn-cyber' : 'border-[var(--border)]'}
              >
                Все
              </Button>
              <Button
                variant={activeFilter === 'active' ? 'default' : 'outline'}
                size="sm"
                onClick={() => { setActiveFilter('active'); setPage(1) }}
                className={activeFilter === 'active' ? 'bg-green-600 hover:bg-green-700' : 'border-[var(--border)]'}
              >
                <CheckCircle className="h-4 w-4 mr-1" />
                Активные
              </Button>
              <Button
                variant={activeFilter === 'inactive' ? 'default' : 'outline'}
                size="sm"
                onClick={() => { setActiveFilter('inactive'); setPage(1) }}
                className={activeFilter === 'inactive' ? 'bg-red-600 hover:bg-red-700' : 'border-[var(--border)]'}
              >
                <XCircle className="h-4 w-4 mr-1" />
                Неактивные
              </Button>
            </div>
            
            {/* Sort */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="border-[var(--border)]">
                  {sortOrder === 'asc' ? <SortAsc className="h-4 w-4 mr-2" /> : <SortDesc className="h-4 w-4 mr-2" />}
                  {sortBy === 'date' ? 'Дата' : sortBy === 'email' ? 'Email' : 'Имя'}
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
                <DropdownMenuItem onClick={() => { setSortBy('email'); setSortOrder('asc') }}>
                  <Mail className="h-4 w-4 mr-2" /> Email (А-Я)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => { setSortBy('email'); setSortOrder('desc') }}>
                  <Mail className="h-4 w-4 mr-2" /> Email (Я-А)
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => { setSortBy('name'); setSortOrder('asc') }}>
                  По имени (А-Я)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => { setSortBy('name'); setSortOrder('desc') }}>
                  По имени (Я-А)
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            
            {/* Refresh */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => { fetchSubscribers(); fetchStats() }}
              className="border-[var(--border)]"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {selectedIds.length > 0 && (
        <div className="flex items-center gap-3 p-4 bg-[var(--bg-secondary)] rounded-lg border border-[var(--accent)]">
          <Badge variant="outline" className="border-[var(--accent)] text-[var(--accent)]">
            {selectedIds.length} выбрано
          </Badge>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="border-green-500 text-green-500 hover:bg-green-500/10"
              onClick={() => handleBulkToggleActive(true)}
            >
              <CheckCircle className="h-4 w-4 mr-1" />
              Активировать
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-yellow-500 text-yellow-500 hover:bg-yellow-500/10"
              onClick={() => handleBulkToggleActive(false)}
            >
              <XCircle className="h-4 w-4 mr-1" />
              Деактивировать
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
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelectedIds([])}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Subscribers List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--accent)]" />
        </div>
      ) : subscribers.length === 0 ? (
        <Card className="card-cyber">
          <CardContent className="py-12 text-center">
            <Users className="h-16 w-16 mx-auto text-[var(--fg-muted)] opacity-50 mb-4" />
            <p className="text-[var(--fg-muted)]">
              {search || activeFilter !== 'all' || sourceFilter !== 'all'
                ? 'Подписчики не найдены'
                : 'Нет подписчиков'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="card-cyber overflow-hidden">
          {/* Select All Header */}
          <div className="flex items-center gap-3 px-4 py-3 bg-[var(--bg-secondary)] border-b border-[var(--border)]">
            <input
              type="checkbox"
              checked={selectedIds.length === subscribers.length && subscribers.length > 0}
              onChange={toggleSelectAll}
              className="w-4 h-4 rounded border-[var(--border)] accent-[var(--accent)]"
            />
            <span className="text-sm text-[var(--fg-muted)]">Выбрать все на странице</span>
            <span className="text-xs text-[var(--fg-muted)] ml-auto">
              {subscribers.length} из {pagination.totalItems}
            </span>
          </div>
          
          {/* List */}
          <div className="divide-y divide-[var(--border)]">
            {subscribers.map((subscriber) => {
              const isSelected = selectedIds.includes(subscriber.id)
              const sourceConfig = SOURCE_CONFIG[subscriber.source] || { label: subscriber.source, icon: Globe, color: 'text-gray-400' }
              const SourceIcon = sourceConfig.icon
              
              return (
                <div
                  key={subscriber.id}
                  className={cn(
                    "flex items-center justify-between p-4 hover:bg-[var(--bg-secondary)] transition-colors",
                    isSelected && "bg-[var(--accent)]/5"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelect(subscriber.id)}
                      className="w-4 h-4 rounded border-[var(--border)] accent-[var(--accent)]"
                    />
                    <div className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center border",
                      subscriber.active 
                        ? "bg-[var(--accent)]/10 border-[var(--accent)]/30" 
                        : "bg-[var(--bg-secondary)] border-[var(--border)]"
                    )}>
                      <Mail className={cn(
                        "h-5 w-5",
                        subscriber.active ? "text-[var(--accent)]" : "text-[var(--fg-muted)]"
                      )} />
                    </div>
                    <div>
                      <p className="font-medium flex items-center gap-2">
                        {subscriber.email}
                        {subscriber.active ? (
                          <Badge variant="outline" className="text-xs bg-green-500/10 text-green-400 border-green-500/30">
                            Активен
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-xs bg-red-500/10 text-red-400 border-red-500/30">
                            Неактивен
                          </Badge>
                        )}
                      </p>
                      {subscriber.name && (
                        <p className="text-sm text-[var(--fg-muted)]">{subscriber.name}</p>
                      )}
                      <div className="flex items-center gap-3 text-xs text-[var(--fg-muted)] mt-1">
                        <span className="flex items-center gap-1">
                          <SourceIcon className={cn("h-3 w-3", sourceConfig.color)} />
                          {sourceConfig.label}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {timeAgo(subscriber.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggleActive(subscriber.id, subscriber.active)}
                      className={cn(
                        "h-8 w-8 p-0",
                        subscriber.active ? "text-yellow-500" : "text-green-500"
                      )}
                      title={subscriber.active ? "Деактивировать" : "Активировать"}
                    >
                      {subscriber.active ? <XCircle className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setDeleteTarget({ type: 'single', id: subscriber.id })
                        setShowDeleteDialog(true)
                      }}
                      className="h-8 w-8 p-0 text-red-500 hover:text-red-600"
                      title="Удалить"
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

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={!pagination.hasPrev}
            onClick={() => setPage(p => p - 1)}
            className="border-[var(--border)]"
          >
            Назад
          </Button>
          <span className="text-sm text-[var(--fg-muted)] px-4">
            {page} / {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={!pagination.hasNext}
            onClick={() => setPage(p => p + 1)}
            className="border-[var(--border)]"
          >
            Далее
          </Button>
        </div>
      )}

      {/* Add Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="bg-[var(--bg)] border-[var(--border)]">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-[var(--accent)]" />
              Добавить подписчика
            </DialogTitle>
            <DialogDescription>
              Добавьте нового подписчика вручную
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm text-[var(--fg-muted)]">Email *</label>
              <Input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="email@example.com"
                className="mt-1 bg-transparent border-[var(--border)]"
              />
            </div>
            <div>
              <label className="text-sm text-[var(--fg-muted)]">Имя (опционально)</label>
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Иван Иванов"
                className="mt-1 bg-transparent border-[var(--border)]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowAddDialog(false)}
              className="border-[var(--border)]"
            >
              Отмена
            </Button>
            <Button
              className="btn-cyber"
              onClick={handleAdd}
              disabled={adding || !newEmail}
            >
              {adding ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <UserPlus className="h-4 w-4 mr-2" />}
              Добавить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Export Dialog */}
      <Dialog open={showExportDialog} onOpenChange={setShowExportDialog}>
        <DialogContent className="bg-[var(--bg)] border-[var(--border)]">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              <Download className="h-5 w-5 text-[var(--accent)]" />
              Экспорт подписчиков
            </DialogTitle>
            <DialogDescription>
              Выберите параметры экспорта
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm text-[var(--fg-muted)] mb-2 block">Фильтр</label>
              <div className="flex gap-2">
                <Button
                  variant={exportOptions.filter === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setExportOptions(prev => ({ ...prev, filter: 'all' }))}
                  className={exportOptions.filter === 'all' ? 'btn-cyber' : 'border-[var(--border)]'}
                >
                  Все
                </Button>
                <Button
                  variant={exportOptions.filter === 'active' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setExportOptions(prev => ({ ...prev, filter: 'active' }))}
                  className={exportOptions.filter === 'active' ? 'bg-green-600 hover:bg-green-700' : 'border-[var(--border)]'}
                >
                  Активные
                </Button>
                <Button
                  variant={exportOptions.filter === 'inactive' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setExportOptions(prev => ({ ...prev, filter: 'inactive' }))}
                  className={exportOptions.filter === 'inactive' ? 'bg-red-600 hover:bg-red-700' : 'border-[var(--border)]'}
                >
                  Неактивные
                </Button>
              </div>
            </div>
            <div>
              <label className="text-sm text-[var(--fg-muted)] mb-2 block">Формат</label>
              <div className="flex gap-2">
                <Button
                  variant={exportOptions.format === 'csv' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setExportOptions(prev => ({ ...prev, format: 'csv' }))}
                  className={exportOptions.format === 'csv' ? 'btn-cyber' : 'border-[var(--border)]'}
                >
                  <FileText className="h-4 w-4 mr-1" />
                  CSV
                </Button>
                <Button
                  variant={exportOptions.format === 'json' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setExportOptions(prev => ({ ...prev, format: 'json' }))}
                  className={exportOptions.format === 'json' ? 'btn-cyber' : 'border-[var(--border)]'}
                >
                  <FileText className="h-4 w-4 mr-1" />
                  JSON
                </Button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowExportDialog(false)}
              className="border-[var(--border)]"
            >
              Отмена
            </Button>
            <Button
              className="btn-cyber"
              onClick={handleExport}
            >
              <Download className="h-4 w-4 mr-2" />
              Экспортировать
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
                ? `Удалить ${selectedIds.length} подписчиков?` 
                : 'Удалить подписчика?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              Это действие <span className="text-red-400">нельзя отменить</span>. 
              {deleteTarget?.type === 'bulk' 
                ? ' Выбранные подписчики будут удалены безвозвратно.' 
                : ' Подписчик будет удалён безвозвратно.'}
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
