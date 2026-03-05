'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import Link from 'next/link'
import { 
  Key, 
  Loader2, 
  Trash2, 
  Plus,
  Copy,
  Mail,
  Clock,
  Check,
  X,
  RefreshCw,
  Shield,
  ShieldOff,
  Search,
  Filter,
  MoreVertical,
  CheckCircle,
  XCircle,
  AlertCircle,
  Timer,
  TrendingUp,
  Send,
  Hash,
  Calendar,
  Download,
  Ban,
  Play,
  Pause,
  Eye,
  EyeOff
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
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface AccessCode {
  id: string
  code: string
  email: string | null
  service: string
  maxUses: number
  usedCount: number
  expiresAt: string | null
  createdAt: string
  isActive: boolean
}

interface Stats {
  total: number
  active: number
  used: number
  expired: number
  deactivated: number
}

const STATUS_CONFIG = {
  ACTIVE: { 
    label: 'Активен', 
    icon: CheckCircle, 
    color: 'text-green-400', 
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-500/30'
  },
  USED: { 
    label: 'Использован', 
    icon: Check, 
    color: 'text-blue-400', 
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/30'
  },
  EXPIRED: { 
    label: 'Истёк', 
    icon: Timer, 
    color: 'text-red-400', 
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/30'
  },
  DEACTIVATED: { 
    label: 'Деактивирован', 
    icon: Ban, 
    color: 'text-gray-400', 
    bgColor: 'bg-gray-500/10',
    borderColor: 'border-gray-500/30'
  },
}

const SERVICE_CONFIG: Record<string, { label: string; icon: string }> = {
  'photo-editor-pro': { label: 'Photo Editor Pro', icon: '📷' },
  'premium-features': { label: 'Premium Features', icon: '⭐' },
  'beta-access': { label: 'Beta Access', icon: '🧪' },
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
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

function formatTimeLeft(expiresAt: string): string {
  const seconds = Math.floor((new Date(expiresAt).getTime() - new Date().getTime()) / 1000)
  
  if (seconds <= 0) return 'истёк'
  if (seconds < 3600) return `${Math.floor(seconds / 60)} мин.`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} ч.`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} дн.`
  return `${Math.floor(seconds / 604800)} нед.`
}

export default function AccessCodesAdminPage() {
  const [accessCodes, setAccessCodes] = useState<AccessCode[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'ACTIVE' | 'USED' | 'EXPIRED' | 'DEACTIVATED'>('all')
  
  // Stats
  const [stats, setStats] = useState<Stats>({
    total: 0,
    active: 0,
    used: 0,
    expired: 0,
    deactivated: 0
  })
  
  // Selection
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  
  // Dialogs
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showBulkDialog, setShowBulkDialog] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'single' | 'bulk'; id?: string } | null>(null)
  const [bulkAction, setBulkAction] = useState<'deactivate' | 'activate' | 'delete'>('deactivate')
  
  // Create form
  const [createForm, setCreateForm] = useState({
    email: '',
    maxUses: '1',
    expiresInDays: '',
    generateCount: '1'
  })
  const [creating, setCreating] = useState(false)
  const [createdCodes, setCreatedCodes] = useState<string[]>([])

  // Calculate stats from codes
  const calculateStats = useCallback((codes: AccessCode[]) => {
    const now = new Date()
    
    const active = codes.filter(c => {
      if (!c.isActive) return false
      if (c.expiresAt && new Date(c.expiresAt) < now) return false
      if (c.maxUses > 0 && c.usedCount >= c.maxUses) return false
      return true
    }).length
    
    const used = codes.filter(c => c.maxUses > 0 && c.usedCount >= c.maxUses && c.isActive).length
    const expired = codes.filter(c => c.expiresAt && new Date(c.expiresAt) < now && c.isActive).length
    const deactivated = codes.filter(c => !c.isActive).length
    
    setStats({
      total: codes.length,
      active,
      used,
      expired,
      deactivated
    })
  }, [])

  const fetchAccessCodes = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/access-codes')
      const data = await res.json()
      const codes = data.accessCodes || []
      setAccessCodes(codes)
      calculateStats(codes)
    } catch (error) {
      console.error('Error fetching access codes:', error)
      toast.error('Ошибка загрузки кодов доступа')
    } finally {
      setLoading(false)
    }
  }, [calculateStats])

  useEffect(() => {
    fetchAccessCodes()
  }, [fetchAccessCodes])

  // Get status for a code
  const getCodeStatus = useCallback((code: AccessCode): keyof typeof STATUS_CONFIG => {
    if (!code.isActive) return 'DEACTIVATED'
    if (code.expiresAt && new Date(code.expiresAt) < new Date()) return 'EXPIRED'
    if (code.maxUses > 0 && code.usedCount >= code.maxUses) return 'USED'
    return 'ACTIVE'
  }, [])

  // Filter codes
  const filteredCodes = useMemo(() => {
    let filtered = accessCodes
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(code => getCodeStatus(code) === statusFilter)
    }
    
    if (search) {
      const query = search.toLowerCase()
      filtered = filtered.filter(code => 
        code.code.toLowerCase().includes(query) ||
        (code.email && code.email.toLowerCase().includes(query)) ||
        code.service.toLowerCase().includes(query)
      )
    }
    
    return filtered
  }, [accessCodes, statusFilter, search, getCodeStatus])

  const handleCreate = async () => {
    setCreating(true)
    setCreatedCodes([])
    
    try {
      const count = parseInt(createForm.generateCount) || 1
      const created: string[] = []
      
      for (let i = 0; i < Math.min(count, 10); i++) {
        const res = await fetch('/api/access-codes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: createForm.email || undefined,
            maxUses: parseInt(createForm.maxUses) || 1,
            expiresInDays: createForm.expiresInDays ? parseInt(createForm.expiresInDays) : undefined,
          }),
        })

        const data = await res.json()
        if (data.success) {
          created.push(data.accessCode.code)
        }
      }
      
      if (created.length > 0) {
        toast.success(`Создано ${created.length} кодов`)
        setCreatedCodes(created)
        fetchAccessCodes()
      }
    } catch (error) {
      toast.error('Ошибка создания кодов')
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    
    try {
      if (deleteTarget.type === 'single' && deleteTarget.id) {
        const res = await fetch(`/api/access-codes?id=${deleteTarget.id}`, { method: 'DELETE' })
        const data = await res.json()
        if (data.success) {
          toast.success('Код удалён')
        }
      } else if (deleteTarget.type === 'bulk' && selectedIds.length > 0) {
        let deleted = 0
        for (const id of selectedIds) {
          const res = await fetch(`/api/access-codes?id=${id}`, { method: 'DELETE' })
          if (res.ok) deleted++
        }
        toast.success(`Удалено ${deleted} кодов`)
        setSelectedIds([])
      }
      
      fetchAccessCodes()
    } catch {
      toast.error('Ошибка удаления')
    } finally {
      setShowDeleteDialog(false)
      setDeleteTarget(null)
    }
  }

  const handleToggleActive = async (id: string, currentActive: boolean) => {
    try {
      const res = await fetch('/api/access-codes', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, isActive: !currentActive })
      })
      
      const data = await res.json()
      if (data.success) {
        toast.success(currentActive ? 'Код деактивирован' : 'Код активирован')
        fetchAccessCodes()
      }
    } catch {
      toast.error('Ошибка')
    }
  }

  const handleBulkAction = async () => {
    if (selectedIds.length === 0) return
    
    try {
      let updated = 0
      
      if (bulkAction === 'delete') {
        for (const id of selectedIds) {
          const res = await fetch(`/api/access-codes?id=${id}`, { method: 'DELETE' })
          if (res.ok) updated++
        }
        toast.success(`Удалено ${updated} кодов`)
        setSelectedIds([])
      } else {
        const newActive = bulkAction === 'activate'
        for (const id of selectedIds) {
          const res = await fetch('/api/access-codes', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, isActive: newActive })
          })
          if (res.ok) updated++
        }
        toast.success(`${updated} кодов ${newActive ? 'активировано' : 'деактивировано'}`)
      }
      
      setShowBulkDialog(false)
      fetchAccessCodes()
    } catch {
      toast.error('Ошибка')
    }
  }

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    toast.success('Код скопирован!', { duration: 1500 })
  }

  const handleCopyAllCodes = () => {
    const codes = filteredCodes.map(c => c.code).join('\n')
    navigator.clipboard.writeText(codes)
    toast.success(`${filteredCodes.length} кодов скопировано`)
  }

  const handleExport = () => {
    const data = filteredCodes.map(c => ({
      code: c.code,
      email: c.email || '',
      service: c.service,
      maxUses: c.maxUses,
      usedCount: c.usedCount,
      expiresAt: c.expiresAt || '',
      status: getCodeStatus(c),
      createdAt: c.createdAt
    }))
    
    const csv = [
      'code,email,service,maxUses,usedCount,expiresAt,status,createdAt',
      ...data.map(c => `${c.code},"${c.email}",${c.service},${c.maxUses},${c.usedCount},"${c.expiresAt}",${c.status},${c.createdAt}`)
    ].join('\n')
    
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `access-codes-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('CSV файл скачан')
  }

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredCodes.length) {
      setSelectedIds([])
    } else {
      setSelectedIds(filteredCodes.map(c => c.id))
    }
  }

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  const closeAddDialog = () => {
    setShowAddDialog(false)
    setCreateForm({
      email: '',
      maxUses: '1',
      expiresInDays: '',
      generateCount: '1'
    })
    setCreatedCodes([])
  }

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
              <Key className="h-6 w-6 text-[var(--accent)]" />
              Коды доступа
            </h1>
            <p className="text-[var(--fg-muted)] text-sm">
              Управление доступом к Pro функциям
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            className="border-[var(--border)]"
          >
            <Download className="h-4 w-4 mr-2" />
            Экспорт
          </Button>
          <Button
            className="btn-cyber"
            onClick={() => setShowAddDialog(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            Создать код
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <Card className="card-cyber">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[var(--accent)]/10 flex items-center justify-center">
                <Key className="h-4 w-4 text-[var(--accent)]" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.total}</p>
                <p className="text-xs text-[var(--fg-muted)]">Всего</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card 
          className={cn("card-cyber cursor-pointer", statusFilter === 'ACTIVE' && "border-[var(--accent)]")}
          onClick={() => setStatusFilter(statusFilter === 'ACTIVE' ? 'all' : 'ACTIVE')}
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-green-500/10 flex items-center justify-center">
                <CheckCircle className="h-4 w-4 text-green-400" />
              </div>
              <div>
                <p className="text-xl font-bold text-green-400">{stats.active}</p>
                <p className="text-xs text-[var(--fg-muted)]">Активных</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card 
          className={cn("card-cyber cursor-pointer", statusFilter === 'USED' && "border-[var(--accent)]")}
          onClick={() => setStatusFilter(statusFilter === 'USED' ? 'all' : 'USED')}
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Check className="h-4 w-4 text-blue-400" />
              </div>
              <div>
                <p className="text-xl font-bold text-blue-400">{stats.used}</p>
                <p className="text-xs text-[var(--fg-muted)]">Использованы</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card 
          className={cn("card-cyber cursor-pointer", statusFilter === 'EXPIRED' && "border-[var(--accent)]")}
          onClick={() => setStatusFilter(statusFilter === 'EXPIRED' ? 'all' : 'EXPIRED')}
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-red-500/10 flex items-center justify-center">
                <Timer className="h-4 w-4 text-red-400" />
              </div>
              <div>
                <p className="text-xl font-bold text-red-400">{stats.expired}</p>
                <p className="text-xs text-[var(--fg-muted)]">Истекли</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card 
          className={cn("card-cyber cursor-pointer", statusFilter === 'DEACTIVATED' && "border-[var(--accent)]")}
          onClick={() => setStatusFilter(statusFilter === 'DEACTIVATED' ? 'all' : 'DEACTIVATED')}
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-gray-500/10 flex items-center justify-center">
                <Ban className="h-4 w-4 text-gray-400" />
              </div>
              <div>
                <p className="text-xl font-bold text-gray-400">{stats.deactivated}</p>
                <p className="text-xs text-[var(--fg-muted)]">Деактивир.</p>
              </div>
            </div>
          </CardContent>
        </Card>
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
                placeholder="Поиск по коду или email..."
                className="pl-9 bg-transparent border-[var(--border)]"
              />
            </div>
            
            <div className="flex gap-2">
              <Button
                variant={statusFilter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter('all')}
                className={statusFilter === 'all' ? 'btn-cyber' : 'border-[var(--border)]'}
              >
                Все
              </Button>
              
              {statusFilter !== 'all' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setStatusFilter('all')}
                  className="border-[var(--border)] text-[var(--fg-muted)]"
                >
                  <X className="h-4 w-4 mr-1" />
                  Сбросить
                </Button>
              )}
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchAccessCodes()}
                className="border-[var(--border)]"
              >
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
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
            className="border-green-500 text-green-500 hover:bg-green-500/10"
            onClick={() => {
              setBulkAction('activate')
              setShowBulkDialog(true)
            }}
          >
            <Play className="h-4 w-4 mr-1" />
            Активировать
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="border-yellow-500 text-yellow-500 hover:bg-yellow-500/10"
            onClick={() => {
              setBulkAction('deactivate')
              setShowBulkDialog(true)
            }}
          >
            <Pause className="h-4 w-4 mr-1" />
            Деактивировать
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="border-red-500 text-red-500 hover:bg-red-500/10"
            onClick={() => {
              setBulkAction('delete')
              setShowBulkDialog(true)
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

      {/* Access Codes List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--accent)]" />
        </div>
      ) : filteredCodes.length === 0 ? (
        <Card className="card-cyber">
          <CardContent className="py-12 text-center">
            <Key className="h-16 w-16 mx-auto text-[var(--fg-muted)] opacity-50 mb-4" />
            <p className="text-[var(--fg-muted)] mb-4">
              {search || statusFilter !== 'all' ? 'Коды не найдены' : 'Нет кодов доступа'}
            </p>
            <Button
              className="btn-cyber"
              onClick={() => setShowAddDialog(true)}
            >
              <Plus className="h-4 w-4 mr-2" />
              Создать первый код
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="card-cyber overflow-hidden">
          {/* Select All Header */}
          <div className="flex items-center gap-3 px-4 py-3 bg-[var(--bg-secondary)] border-b border-[var(--border)]">
            <input
              type="checkbox"
              checked={selectedIds.length === filteredCodes.length && filteredCodes.length > 0}
              onChange={toggleSelectAll}
              className="w-4 h-4 rounded border-[var(--border)] accent-[var(--accent)]"
            />
            <span className="text-sm text-[var(--fg-muted)]">Выбрать все на странице</span>
            <div className="ml-auto flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopyAllCodes}
                className="text-xs"
              >
                <Copy className="h-3 w-3 mr-1" />
                Копировать все
              </Button>
              <span className="text-xs text-[var(--fg-muted)]">
                {filteredCodes.length} кодов
              </span>
            </div>
          </div>
          
          <div className="divide-y divide-[var(--border)]">
            {filteredCodes.map((code) => {
              const status = getCodeStatus(code)
              const statusConfig = STATUS_CONFIG[status]
              const StatusIcon = statusConfig.icon
              const isSelected = selectedIds.includes(code.id)
              const serviceConfig = SERVICE_CONFIG[code.service] || { label: code.service, icon: '🔑' }
              
              return (
                <div
                  key={code.id}
                  className={cn(
                    "flex items-center justify-between p-4 hover:bg-[var(--bg-secondary)] transition-colors",
                    isSelected && "bg-[var(--accent)]/5"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelect(code.id)}
                      className="w-4 h-4 rounded border-[var(--border)] accent-[var(--accent)]"
                    />
                    
                    <div className={cn(
                      "w-10 h-10 rounded-lg flex items-center justify-center border",
                      statusConfig.bgColor,
                      statusConfig.borderColor
                    )}>
                      <Key className={cn("h-5 w-5", statusConfig.color)} />
                    </div>
                    
                    <div>
                      <div className="flex items-center gap-2">
                        <code className="font-mono text-sm bg-[var(--bg-secondary)] px-2 py-0.5 rounded border border-[var(--border)]">
                          {code.code}
                        </code>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={() => handleCopyCode(code.code)}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                        <span className="text-sm">{serviceConfig.icon}</span>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-[var(--fg-muted)]">
                        {code.email && (
                          <span className="flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {code.email}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {timeAgo(code.createdAt)}
                        </span>
                        <Badge 
                          variant="outline" 
                          className={cn("text-xs", statusConfig.bgColor, statusConfig.color, statusConfig.borderColor)}
                        >
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {statusConfig.label}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-right text-xs text-[var(--fg-muted)]">
                      <div className="flex items-center gap-1 justify-end">
                        <Hash className="h-3 w-3" />
                        <span>{code.usedCount}/{code.maxUses === 0 ? '∞' : code.maxUses}</span>
                      </div>
                      {code.expiresAt && (
                        <div className={cn(
                          "flex items-center gap-1 justify-end mt-1",
                          status === 'EXPIRED' && "text-red-400"
                        )}>
                          <Calendar className="h-3 w-3" />
                          {status === 'EXPIRED' 
                            ? 'Истёк' 
                            : `${formatTimeLeft(code.expiresAt)}`
                          }
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className={cn(
                          "h-8 w-8 p-0",
                          code.isActive ? "text-yellow-500" : "text-green-500"
                        )}
                        onClick={() => handleToggleActive(code.id, code.isActive)}
                        title={code.isActive ? "Деактивировать" : "Активировать"}
                      >
                        {code.isActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-red-500"
                        onClick={() => {
                          setDeleteTarget({ type: 'single', id: code.id })
                          setShowDeleteDialog(true)
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {/* Create Dialog */}
      <Dialog open={showAddDialog} onOpenChange={closeAddDialog}>
        <DialogContent className="bg-[var(--bg)] border-[var(--border)] max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              <Plus className="h-5 w-5 text-[var(--accent)]" />
              Создать коды доступа
            </DialogTitle>
            <DialogDescription>
              Создайте один или несколько кодов доступа
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Количество кодов</Label>
              <Input
                type="number"
                value={createForm.generateCount}
                onChange={(e) => setCreateForm(prev => ({ ...prev, generateCount: e.target.value }))}
                placeholder="1"
                min="1"
                max="10"
                className="mt-1 bg-transparent border-[var(--border)]"
              />
              <p className="text-xs text-[var(--fg-muted)] mt-1">
                Максимум 10 кодов за раз
              </p>
            </div>
            <div>
              <Label>Email (опционально)</Label>
              <Input
                type="email"
                value={createForm.email}
                onChange={(e) => setCreateForm(prev => ({ ...prev, email: e.target.value }))}
                placeholder="user@example.com"
                className="mt-1 bg-transparent border-[var(--border)]"
              />
              <p className="text-xs text-[var(--fg-muted)] mt-1">
                Если указан, код будет связан с этим email
              </p>
            </div>
            <div>
              <Label>Максимум использований</Label>
              <Input
                type="number"
                value={createForm.maxUses}
                onChange={(e) => setCreateForm(prev => ({ ...prev, maxUses: e.target.value }))}
                placeholder="1"
                min="0"
                className="mt-1 bg-transparent border-[var(--border)]"
              />
              <p className="text-xs text-[var(--fg-muted)] mt-1">
                0 = неограниченное количество
              </p>
            </div>
            <div>
              <Label>Срок действия (дней)</Label>
              <Input
                type="number"
                value={createForm.expiresInDays}
                onChange={(e) => setCreateForm(prev => ({ ...prev, expiresInDays: e.target.value }))}
                placeholder="Без ограничений"
                min="1"
                className="mt-1 bg-transparent border-[var(--border)]"
              />
              <p className="text-xs text-[var(--fg-muted)] mt-1">
                Оставьте пустым для бессрочного кода
              </p>
            </div>
            
            {/* Created codes */}
            {createdCodes.length > 0 && (
              <div className="p-3 bg-[var(--bg-secondary)] rounded-lg border border-[var(--border)]">
                <p className="text-sm font-medium mb-2">Созданные коды:</p>
                <div className="space-y-1">
                  {createdCodes.map((code, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <code className="font-mono text-sm">{code}</code>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0"
                        onClick={() => handleCopyCode(code)}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full mt-2 border-[var(--border)]"
                  onClick={() => {
                    navigator.clipboard.writeText(createdCodes.join('\n'))
                    toast.success('Все коды скопированы')
                  }}
                >
                  <Copy className="h-4 w-4 mr-2" />
                  Копировать все
                </Button>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={closeAddDialog}
              className="border-[var(--border)]"
            >
              Закрыть
            </Button>
            <Button
              className="btn-cyber"
              onClick={handleCreate}
              disabled={creating}
            >
              {creating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plus className="h-4 w-4 mr-2" />}
              Создать
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Action Confirmation Dialog */}
      <AlertDialog open={showBulkDialog} onOpenChange={setShowBulkDialog}>
        <AlertDialogContent className="bg-[var(--bg)] border-[var(--border)]">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {bulkAction === 'activate' && 'Активировать коды?'}
              {bulkAction === 'deactivate' && 'Деактивировать коды?'}
              {bulkAction === 'delete' && 'Удалить коды?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {bulkAction === 'activate' && `${selectedIds.length} кодов будут активированы.`}
              {bulkAction === 'deactivate' && `${selectedIds.length} кодов будут деактивированы.`}
              {bulkAction === 'delete' && (
                <>
                  {selectedIds.length} кодов будут <span className="text-red-400">удалены безвозвратно</span>.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-[var(--border)]">Отмена</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBulkAction}
              className={bulkAction === 'delete' ? 'bg-red-600 hover:bg-red-700' : 'btn-cyber'}
            >
              {bulkAction === 'activate' && 'Активировать'}
              {bulkAction === 'deactivate' && 'Деактивировать'}
              {bulkAction === 'delete' && 'Удалить'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="bg-[var(--bg)] border-[var(--border)]">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-red-500" />
              {deleteTarget?.type === 'bulk' 
                ? `Удалить ${selectedIds.length} кодов?` 
                : 'Удалить код?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              Это действие <span className="text-red-400">нельзя отменить</span>. 
              Код(ы) будут удалены безвозвратно.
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
