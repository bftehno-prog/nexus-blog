'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { 
  Plus, Edit, Trash2, GripVertical, ChevronRight, Eye, EyeOff, 
  ExternalLink, Menu, X, RefreshCw, Search, ArrowUp, ArrowDown,
  Link2, FileText, Home, Settings, Users, Mail, Hash,
  Globe, ShoppingBag, Briefcase, BookOpen, Camera, Code,
  Palette, Music, Video, Gamepad2, Gift, Heart, Star,
  Zap, Shield, Bell, Calendar, Clock, Map, Phone,
  MoreVertical, ChevronDown, ChevronUp, Copy, Check
} from 'lucide-react'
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

interface MenuItem {
  id: string
  label: string
  url: string
  description: string | null
  imageUrl: string | null
  icon: string | null
  order: number
  isVisible: boolean
  openInNewTab: boolean
  parentId: string | null
  children: MenuItem[]
}

interface Stats {
  total: number
  visible: number
  hidden: number
  withChildren: number
}

// Icon mapping
const ICON_MAP: Record<string, React.ElementType> = {
  Home, FileText, Settings, Users, Mail, Hash, Globe, ShoppingBag,
  Briefcase, BookOpen, Camera, Code, Palette, Music, Video, Gamepad2,
  Gift, Heart, Star, Zap, Shield, Bell, Calendar, Clock, Map, Phone, Link2
}

const QUICK_LINKS = [
  { label: 'Главная', url: '/', icon: 'Home' },
  { label: 'Блог', url: '/blog', icon: 'FileText' },
  { label: 'О нас', url: '/about', icon: 'Users' },
  { label: 'Контакты', url: '/contact', icon: 'Mail' },
  { label: 'Сервисы', url: '/services', icon: 'Code' },
  { label: 'Портфолио', url: '/portfolio', icon: 'Camera' },
]

function getIconComponent(iconName: string | null): React.ElementType {
  if (!iconName) return Link2
  return ICON_MAP[iconName] || Link2
}

export default function MenuAdminPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  
  // Stats
  const [stats, setStats] = useState<Stats>({
    total: 0,
    visible: 0,
    hidden: 0,
    withChildren: 0
  })
  
  // Dialogs
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<MenuItem | null>(null)
  const [expandedItems, setExpandedItems] = useState<string[]>([])
  
  // Form
  const [formData, setFormData] = useState({
    label: '',
    url: '',
    description: '',
    imageUrl: '',
    icon: '',
    parentId: '',
    openInNewTab: false
  })
  const [saving, setSaving] = useState(false)

  const calculateStats = useCallback((items: MenuItem[]) => {
    let total = items.length
    let visible = 0
    let hidden = 0
    let withChildren = 0
    
    items.forEach(item => {
      if (item.isVisible) visible++
      else hidden++
      if (item.children.length > 0) {
        withChildren++
        total += item.children.length
        item.children.forEach(child => {
          if (child.isVisible) visible++
          else hidden++
        })
      }
    })
    
    setStats({ total, visible, hidden, withChildren })
  }, [])

  const fetchMenuItems = useCallback(async () => {
    setIsLoading(true)
    try {
      const res = await fetch('/api/menu')
      if (res.ok) {
        const data = await res.json()
        setMenuItems(data.menuItems)
        calculateStats(data.menuItems)
      }
    } catch (error) {
      console.error('Error fetching menu items:', error)
      toast.error('Ошибка загрузки меню')
    } finally {
      setIsLoading(false)
    }
  }, [calculateStats])

  useEffect(() => {
    fetchMenuItems()
  }, [fetchMenuItems])

  const openModal = (item?: MenuItem, parentId?: string) => {
    if (item) {
      setEditingItem(item)
      setFormData({
        label: item.label,
        url: item.url,
        description: item.description || '',
        imageUrl: item.imageUrl || '',
        icon: item.icon || '',
        parentId: item.parentId || '',
        openInNewTab: item.openInNewTab
      })
    } else {
      setEditingItem(null)
      setFormData({
        label: '',
        url: '',
        description: '',
        imageUrl: '',
        icon: '',
        parentId: parentId || '',
        openInNewTab: false
      })
    }
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingItem(null)
    setFormData({
      label: '',
      url: '',
      description: '',
      imageUrl: '',
      icon: '',
      parentId: '',
      openInNewTab: false
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.label || !formData.url) {
      toast.error('Название и URL обязательны')
      return
    }
    
    setSaving(true)
    try {
      if (editingItem) {
        const res = await fetch(`/api/menu/${editingItem.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            label: formData.label,
            url: formData.url,
            description: formData.description || null,
            imageUrl: formData.imageUrl || null,
            icon: formData.icon || null,
            openInNewTab: formData.openInNewTab
          })
        })
        
        if (res.ok) {
          toast.success('Пункт меню обновлён')
          fetchMenuItems()
          closeModal()
        } else {
          toast.error('Ошибка обновления')
        }
      } else {
        const res = await fetch('/api/menu', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            label: formData.label,
            url: formData.url,
            description: formData.description || null,
            imageUrl: formData.imageUrl || null,
            icon: formData.icon || null,
            parentId: formData.parentId || null,
            openInNewTab: formData.openInNewTab
          })
        })
        
        if (res.ok) {
          toast.success('Пункт меню создан')
          fetchMenuItems()
          closeModal()
        } else {
          toast.error('Ошибка создания')
        }
      }
    } catch {
      toast.error('Ошибка сохранения')
    } finally {
      setSaving(false)
    }
  }

  const toggleVisibility = async (item: MenuItem) => {
    try {
      const res = await fetch(`/api/menu/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isVisible: !item.isVisible })
      })
      
      if (res.ok) {
        toast.success(item.isVisible ? 'Пункт скрыт' : 'Пункт показан')
        fetchMenuItems()
      }
    } catch {
      toast.error('Ошибка изменения видимости')
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    
    try {
      const res = await fetch(`/api/menu/${deleteTarget.id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Пункт меню удалён')
        fetchMenuItems()
      }
    } catch {
      toast.error('Ошибка удаления')
    } finally {
      setShowDeleteDialog(false)
      setDeleteTarget(null)
    }
  }

  const moveItem = async (item: MenuItem, direction: 'up' | 'down') => {
    const siblings = item.parentId 
      ? menuItems.find(i => i.id === item.parentId)?.children || []
      : menuItems
    
    const currentIndex = siblings.findIndex(s => s.id === item.id)
    const swapIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1
    
    if (swapIndex < 0 || swapIndex >= siblings.length) return
    
    const items = [
      { id: item.id, order: siblings[swapIndex].order, parentId: item.parentId },
      { id: siblings[swapIndex].id, order: item.order, parentId: siblings[swapIndex].parentId }
    ]
    
    try {
      const res = await fetch('/api/menu', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items })
      })
      
      if (res.ok) {
        fetchMenuItems()
      }
    } catch {
      toast.error('Ошибка перемещения')
    }
  }

  const toggleExpand = (id: string) => {
    setExpandedItems(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url)
    toast.success('URL скопирован', { duration: 1500 })
  }

  const handleQuickAdd = (link: typeof QUICK_LINKS[0]) => {
    setFormData({
      label: link.label,
      url: link.url,
      description: '',
      imageUrl: '',
      icon: link.icon,
      parentId: '',
      openInNewTab: false
    })
    setIsModalOpen(true)
  }

  // Filter items by search
  const filteredItems = menuItems.filter(item => {
    if (!search) return true
    const query = search.toLowerCase()
    const matchesParent = item.label.toLowerCase().includes(query) || 
                          item.url.toLowerCase().includes(query)
    const matchesChild = item.children.some(child => 
      child.label.toLowerCase().includes(query) || 
      child.url.toLowerCase().includes(query)
    )
    return matchesParent || matchesChild
  })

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
              <Menu className="h-6 w-6 text-[var(--accent)]" />
              Управление меню
            </h1>
            <p className="text-[var(--fg-muted)] text-sm">
              Настройте структуру навигационного меню
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchMenuItems()}
            className="border-[var(--border)]"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button
            className="btn-cyber"
            onClick={() => openModal()}
          >
            <Plus className="h-4 w-4 mr-2" />
            Добавить пункт
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="card-cyber">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[var(--accent)]/10 flex items-center justify-center">
                <Menu className="h-4 w-4 text-[var(--accent)]" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.total}</p>
                <p className="text-xs text-[var(--fg-muted)]">Всего пунктов</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="card-cyber">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-green-500/10 flex items-center justify-center">
                <Eye className="h-4 w-4 text-green-400" />
              </div>
              <div>
                <p className="text-xl font-bold text-green-400">{stats.visible}</p>
                <p className="text-xs text-[var(--fg-muted)]">Видимых</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="card-cyber">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-red-500/10 flex items-center justify-center">
                <EyeOff className="h-4 w-4 text-red-400" />
              </div>
              <div>
                <p className="text-xl font-bold text-red-400">{stats.hidden}</p>
                <p className="text-xs text-[var(--fg-muted)]">Скрытых</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="card-cyber">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <ChevronRight className="h-4 w-4 text-blue-400" />
              </div>
              <div>
                <p className="text-xl font-bold text-blue-400">{stats.withChildren}</p>
                <p className="text-xs text-[var(--fg-muted)]">С подпунктами</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Add */}
      <Card className="card-cyber">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-[var(--fg-muted)]">
            Быстрое добавление
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {QUICK_LINKS.map((link) => {
              const Icon = ICON_MAP[link.icon] || Link2
              return (
                <Button
                  key={link.url}
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickAdd(link)}
                  className="border-[var(--border)] hover:border-[var(--accent)]"
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {link.label}
                </Button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Search */}
      <Card className="card-cyber">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск по названию или URL..."
              className="pl-9 bg-transparent border-[var(--border)]"
            />
          </div>
        </CardContent>
      </Card>

      {/* Menu Items List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--accent)]" />
        </div>
      ) : filteredItems.length === 0 ? (
        <Card className="card-cyber">
          <CardContent className="py-12 text-center">
            <Menu className="h-16 w-16 mx-auto text-[var(--fg-muted)] opacity-50 mb-4" />
            <p className="text-[var(--fg-muted)] mb-4">
              {search ? 'Пункты не найдены' : 'Меню пустое. Добавьте первый пункт.'}
            </p>
            <Button
              className="btn-cyber"
              onClick={() => openModal()}
            >
              <Plus className="h-4 w-4 mr-2" />
              Добавить пункт
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="card-cyber overflow-hidden">
          <div className="divide-y divide-[var(--border)]">
            {filteredItems.map((item, index) => {
              const hasChildren = item.children.length > 0
              const isExpanded = expandedItems.includes(item.id)
              const Icon = getIconComponent(item.icon)
              
              return (
                <div key={item.id}>
                  {/* Parent Item */}
                  <div 
                    className={cn(
                      "flex items-center gap-3 p-4 hover:bg-[var(--bg-secondary)] transition-colors",
                      !item.isVisible && "opacity-50"
                    )}
                  >
                    {/* Order */}
                    <div className="flex flex-col gap-0.5">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-5 w-5 p-0 text-[var(--fg-muted)] hover:text-[var(--accent)]"
                        onClick={() => moveItem(item, 'up')}
                        disabled={index === 0}
                      >
                        <ArrowUp className="h-3 w-3" />
                      </Button>
                      <span className="text-xs font-mono text-center text-[var(--fg-muted)]">
                        {index + 1}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-5 w-5 p-0 text-[var(--fg-muted)] hover:text-[var(--accent)]"
                        onClick={() => moveItem(item, 'down')}
                        disabled={index === filteredItems.length - 1}
                      >
                        <ArrowDown className="h-3 w-3" />
                      </Button>
                    </div>
                    
                    {/* Icon */}
                    <div className={cn(
                      "w-9 h-9 rounded-lg flex items-center justify-center border",
                      item.isVisible 
                        ? "bg-[var(--accent)]/10 border-[var(--accent)]/30" 
                        : "bg-[var(--bg-secondary)] border-[var(--border)]"
                    )}>
                      <Icon className={cn(
                        "h-4 w-4",
                        item.isVisible ? "text-[var(--accent)]" : "text-[var(--fg-muted)]"
                      )} />
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium">{item.label}</span>
                        {!item.isVisible && (
                          <Badge variant="outline" className="text-xs bg-red-500/10 text-red-400 border-red-500/30">
                            Скрыт
                          </Badge>
                        )}
                        {hasChildren && (
                          <Badge variant="outline" className="text-xs bg-blue-500/10 text-blue-400 border-blue-500/30">
                            {item.children.length} подп.
                          </Badge>
                        )}
                        {item.openInNewTab && (
                          <ExternalLink className="w-3 h-3 text-[var(--fg-muted)]" />
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm text-[var(--fg-muted)] truncate">
                          {item.url}
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-5 w-5 p-0"
                          onClick={() => copyUrl(item.url)}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                      {item.description && (
                        <p className="text-xs text-[var(--fg-muted)] mt-1 line-clamp-1">
                          {item.description}
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1">
                      {hasChildren && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => toggleExpand(item.id)}
                        >
                          {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className={cn("h-8 w-8 p-0", item.isVisible ? "text-green-500" : "text-red-500")}
                        onClick={() => toggleVisibility(item)}
                        title={item.isVisible ? 'Скрыть' : 'Показать'}
                      >
                        {item.isVisible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => openModal(item)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-red-500"
                        onClick={() => {
                          setDeleteTarget(item)
                          setShowDeleteDialog(true)
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Add Submenu Button */}
                  <div className="px-4 pb-2 pl-16">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openModal(undefined, item.id)}
                      className="text-xs text-[var(--fg-muted)] hover:text-[var(--accent)]"
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Добавить подпункт
                    </Button>
                  </div>

                  {/* Children Items */}
                  {hasChildren && isExpanded && (
                    <div className="ml-16 mr-4 mb-2 space-y-1 border-l-2 border-[var(--accent)]/30 pl-3">
                      {item.children.map((child, childIndex) => {
                        const ChildIcon = getIconComponent(child.icon)
                        
                        return (
                          <div 
                            key={child.id}
                            className={cn(
                              "flex items-center gap-3 p-3 bg-[var(--bg-secondary)]/30 rounded-lg border border-[var(--border)]",
                              !child.isVisible && "opacity-50"
                            )}
                          >
                            <ChevronRight className="w-4 h-4 text-[var(--fg-muted)] flex-shrink-0" />
                            
                            <div className="w-6 h-6 rounded flex items-center justify-center bg-[var(--bg-secondary)]">
                              <ChildIcon className="w-3 h-3 text-[var(--fg-muted)]" />
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-sm">{child.label}</span>
                                {!child.isVisible && (
                                  <Badge variant="outline" className="text-xs bg-red-500/10 text-red-400 border-red-500/30">
                                    Скрыт
                                  </Badge>
                                )}
                                {child.openInNewTab && (
                                  <ExternalLink className="w-3 h-3 text-[var(--fg-muted)]" />
                                )}
                              </div>
                              <span className="text-xs text-[var(--fg-muted)] truncate block">
                                {child.url}
                              </span>
                            </div>

                            <div className="flex items-center gap-1 flex-shrink-0">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0"
                                onClick={() => moveItem(child, 'up')}
                                disabled={childIndex === 0}
                              >
                                <ArrowUp className="h-3 w-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0"
                                onClick={() => moveItem(child, 'down')}
                                disabled={childIndex === item.children.length - 1}
                              >
                                <ArrowDown className="h-3 w-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className={cn("h-6 w-6 p-0", child.isVisible ? "text-green-500" : "text-red-500")}
                                onClick={() => toggleVisibility(child)}
                              >
                                {child.isVisible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0"
                                onClick={() => openModal(child)}
                              >
                                <Edit className="h-3 w-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0 text-red-500"
                                onClick={() => {
                                  setDeleteTarget(child)
                                  setShowDeleteDialog(true)
                                }}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {/* Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="bg-[var(--bg)] border-[var(--border)] max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              {editingItem ? (
                <>
                  <Edit className="h-5 w-5 text-[var(--accent)]" />
                  Редактировать пункт
                </>
              ) : (
                <>
                  <Plus className="h-5 w-5 text-[var(--accent)]" />
                  Новый пункт меню
                </>
              )}
            </DialogTitle>
            {formData.parentId && (
              <DialogDescription>
                Это будет подпункт меню
              </DialogDescription>
            )}
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-[var(--fg-muted)] mb-1">Название *</label>
              <Input
                type="text"
                value={formData.label}
                onChange={e => setFormData({ ...formData, label: e.target.value })}
                className="bg-transparent border-[var(--border)]"
                placeholder="Например: Блог"
                required
              />
            </div>

            <div>
              <label className="block text-sm text-[var(--fg-muted)] mb-1">URL *</label>
              <Input
                type="text"
                value={formData.url}
                onChange={e => setFormData({ ...formData, url: e.target.value })}
                className="bg-transparent border-[var(--border)]"
                placeholder="/page или https://..."
                required
              />
            </div>

            <div>
              <label className="block text-sm text-[var(--fg-muted)] mb-1">
                Иконка
              </label>
              <div className="grid grid-cols-8 gap-1 p-2 bg-[var(--bg-secondary)] rounded-lg border border-[var(--border)]">
                {Object.entries(ICON_MAP).map(([name, IconComponent]) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setFormData({ ...formData, icon: formData.icon === name ? '' : name })}
                    className={cn(
                      "w-8 h-8 rounded flex items-center justify-center transition-colors",
                      formData.icon === name 
                        ? "bg-[var(--accent)] text-[var(--bg)]" 
                        : "hover:bg-[var(--bg)]"
                    )}
                    title={name}
                  >
                    <IconComponent className="h-4 w-4" />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm text-[var(--fg-muted)] mb-1">
                Описание (для превью)
              </label>
              <Textarea
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                className="bg-transparent border-[var(--border)] min-h-[60px] resize-none"
                placeholder="Краткое описание страницы"
              />
            </div>

            <div>
              <label className="block text-sm text-[var(--fg-muted)] mb-1">
                URL изображения (для превью)
              </label>
              <Input
                type="text"
                value={formData.imageUrl}
                onChange={e => setFormData({ ...formData, imageUrl: e.target.value })}
                className="bg-transparent border-[var(--border)]"
                placeholder="https://..."
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="openInNewTab"
                checked={formData.openInNewTab}
                onChange={e => setFormData({ ...formData, openInNewTab: e.target.checked })}
                className="w-4 h-4 rounded border-[var(--border)] accent-[var(--accent)]"
              />
              <label htmlFor="openInNewTab" className="text-sm">
                Открывать в новой вкладке
              </label>
            </div>
          </form>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={closeModal}
              className="border-[var(--border)]"
            >
              Отмена
            </Button>
            <Button
              className="btn-cyber"
              onClick={handleSubmit}
              disabled={saving}
            >
              {saving ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
              ) : null}
              {editingItem ? 'Сохранить' : 'Создать'}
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
              Удалить пункт меню?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget?.children && deleteTarget.children.length > 0 ? (
                <>
                  Пункт "{deleteTarget.label}" имеет {deleteTarget.children.length} подпунктов. 
                  Все они также будут <span className="text-red-400">удалены</span>.
                </>
              ) : (
                <>
                  Пункт "{deleteTarget?.label}" будет <span className="text-red-400">удалён безвозвратно</span>.
                </>
              )}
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
