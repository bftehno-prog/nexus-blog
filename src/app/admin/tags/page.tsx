'use client'

import { useEffect, useState, useCallback } from 'react'
import { 
  Plus, 
  Edit, 
  Trash2, 
  Tag, 
  Code, 
  Palette, 
  Sparkles,
  FileText,
  Eye,
  Search,
  X,
  Check,
  Hash,
  Layers,
  ArrowUpDown,
  Filter
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import { generateSlug } from '@/lib/blog'

type TagType = 'LANGUAGE' | 'TECHNIQUE' | 'THEME'

interface TagItem {
  id: string
  name: string
  slug: string
  type: TagType
  color: string | null
  description: string | null
  createdAt: string
  _count: { posts: number }
}

const tagTypeConfig: Record<TagType, { label: string; icon: typeof Code; color: string; description: string }> = {
  LANGUAGE: { 
    label: 'Язык', 
    icon: Code, 
    color: '#3b82f6',
    description: 'Языки программирования'
  },
  TECHNIQUE: { 
    label: 'Техника', 
    icon: Palette, 
    color: '#8b5cf6',
    description: 'Техники и методы'
  },
  THEME: { 
    label: 'Тема', 
    icon: Sparkles, 
    color: '#f59e0b',
    description: 'Темы и концепции'
  },
}

// Helper component for tag icon preview
function TagIconPreview({ type, color }: { type: TagType; color: string }) {
  const IconComponent = tagTypeConfig[type].icon
  return <IconComponent className="h-5 w-5" style={{ color: color }} />
}

// Color presets with names
const colorPresets = [
  { name: 'Неоновый зелёный', color: '#00ff41' },
  { name: 'Индиго', color: '#6366f1' },
  { name: 'Фиолетовый', color: '#8b5cf6' },
  { name: 'Розовый', color: '#ec4899' },
  { name: 'Красный', color: '#ef4444' },
  { name: 'Оранжевый', color: '#f97316' },
  { name: 'Жёлтый', color: '#eab308' },
  { name: 'Зелёный', color: '#22c55e' },
  { name: 'Бирюзовый', color: '#14b8a6' },
  { name: 'Голубой', color: '#06b6d4' },
  { name: 'Синий', color: '#3b82f6' },
  { name: 'Серый', color: '#6b7280' },
]

export default function AdminTagsPage() {
  const [tags, setTags] = useState<TagItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showDialog, setShowDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [tagToDelete, setTagToDelete] = useState<TagItem | null>(null)
  const [editingTag, setEditingTag] = useState<TagItem | null>(null)
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [type, setType] = useState<TagType>('THEME')
  const [color, setColor] = useState('#00ff41')
  const [description, setDescription] = useState('')
  const [saving, setSaving] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState<TagType | 'ALL'>('ALL')
  const [sortBy, setSortBy] = useState<'name' | 'posts' | 'created'>('created')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  useEffect(() => {
    fetchTags()
  }, [])

  async function fetchTags() {
    setLoading(true)
    try {
      const res = await fetch('/api/tags')
      const data = await res.json()
      if (data.success) {
        setTags(data.data)
      }
    } catch (error) {
      console.error('Error fetching tags:', error)
      toast.error('Ошибка загрузки тегов')
    } finally {
      setLoading(false)
    }
  }

  const openCreateDialog = () => {
    setEditingTag(null)
    setName('')
    setSlug('')
    setType('THEME')
    setColor('#00ff41')
    setDescription('')
    setShowDialog(true)
  }

  const openEditDialog = (tag: TagItem) => {
    setEditingTag(tag)
    setName(tag.name)
    setSlug(tag.slug)
    setType(tag.type)
    setColor(tag.color || '#00ff41')
    setDescription(tag.description || '')
    setShowDialog(true)
  }

  const openDeleteDialog = (tag: TagItem) => {
    setTagToDelete(tag)
    setShowDeleteDialog(true)
  }

  // Auto-generate slug from name
  const handleNameChange = (value: string) => {
    setName(value)
    if (!editingTag && !slug) {
      setSlug(generateSlug(value))
    }
  }

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error('Название обязательно')
      return
    }

    setSaving(true)
    try {
      const url = editingTag ? `/api/tags/${editingTag.id}` : '/api/tags'
      const method = editingTag ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name, 
          slug: slug || generateSlug(name), 
          type, 
          color, 
          description 
        })
      })

      const data = await res.json()

      if (data.success) {
        toast.success(editingTag ? 'Тег обновлён' : 'Тег создан')
        setShowDialog(false)
        fetchTags()
      } else {
        toast.error(data.error || 'Ошибка сохранения тега')
      }
    } catch (error) {
      toast.error('Ошибка сохранения тега')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!tagToDelete) return

    try {
      const res = await fetch(`/api/tags/${tagToDelete.id}`, { method: 'DELETE' })
      const data = await res.json()

      if (data.success) {
        toast.success('Тег удалён')
        setTags(tags.filter(t => t.id !== tagToDelete.id))
        setShowDeleteDialog(false)
        setTagToDelete(null)
      } else {
        toast.error(data.error || 'Ошибка удаления тега')
      }
    } catch (error) {
      toast.error('Ошибка удаления тега')
    }
  }

  // Filter and sort tags
  const filteredTags = tags
    .filter(t => {
      const matchesSearch = 
        t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()))
      const matchesType = filterType === 'ALL' || t.type === filterType
      return matchesSearch && matchesType
    })
    .sort((a, b) => {
      let comparison = 0
      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name)
          break
        case 'posts':
          comparison = a._count.posts - b._count.posts
          break
        case 'created':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          break
      }
      return sortOrder === 'desc' ? -comparison : comparison
    })

  // Grouped counts
  const groupedTags = {
    LANGUAGE: tags.filter(t => t.type === 'LANGUAGE'),
    TECHNIQUE: tags.filter(t => t.type === 'TECHNIQUE'),
    THEME: tags.filter(t => t.type === 'THEME'),
  }

  const totalPosts = tags.reduce((sum, t) => sum + t._count.posts, 0)

  // Close dialog handler
  const closeDialog = useCallback(() => {
    setShowDialog(false)
    setEditingTag(null)
  }, [])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Теги</h1>
          <p className="text-[var(--fg-muted)] text-sm">
            Управление тегами: языки, техники, темы
          </p>
        </div>
        <Button className="btn-cyber" onClick={openCreateDialog}>
          <Plus className="h-4 w-4 mr-2" />
          Новый тег
        </Button>
      </div>

      {/* Stats by Type */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card 
          className={`card-cyber cursor-pointer transition-all ${filterType === 'ALL' ? 'border-[var(--accent)]' : ''}`}
          onClick={() => setFilterType('ALL')}
        >
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-[var(--accent)]/10 flex items-center justify-center">
              <Layers className="h-6 w-6 text-[var(--accent)]" />
            </div>
            <div>
              <p className="text-2xl font-bold">{tags.length}</p>
              <p className="text-sm text-[var(--fg-muted)]">Все теги</p>
            </div>
          </CardContent>
        </Card>
        {Object.entries(tagTypeConfig).map(([key, config]) => (
          <Card 
            key={key}
            className={`card-cyber cursor-pointer transition-all ${filterType === key ? 'border-[var(--accent)]' : ''}`}
            onClick={() => setFilterType(filterType === key as TagType ? 'ALL' : key as TagType)}
          >
            <CardContent className="p-4 flex items-center gap-4">
              <div 
                className="w-12 h-12 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: config.color + '20' }}
              >
                <config.icon className="h-6 w-6" style={{ color: config.color }} />
              </div>
              <div>
                <p className="text-2xl font-bold">{groupedTags[key as TagType].length}</p>
                <p className="text-sm text-[var(--fg-muted)]">{config.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search and Sort */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)]" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Поиск тегов..."
            className="pl-10 bg-transparent border-[var(--border)]"
          />
          {searchQuery && (
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
              onClick={() => setSearchQuery('')}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
        <div className="flex gap-2">
          <Select value={filterType} onValueChange={(v) => setFilterType(v as TagType | 'ALL')}>
            <SelectTrigger className="w-[140px] bg-transparent border-[var(--border)]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Все типы</SelectItem>
              {Object.entries(tagTypeConfig).map(([key, config]) => (
                <SelectItem key={key} value={key}>
                  <div className="flex items-center gap-2">
                    <config.icon className="h-4 w-4" style={{ color: config.color }} />
                    {config.label}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="sm"
            className={`border-[var(--border)] ${sortBy === 'name' ? 'text-[var(--accent)] border-[var(--accent)]' : ''}`}
            onClick={() => {
              if (sortBy === 'name') {
                setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
              } else {
                setSortBy('name')
                setSortOrder('asc')
              }
            }}
          >
            <ArrowUpDown className="h-4 w-4 mr-2" />
            Имя
          </Button>
          <Button
            variant="outline"
            size="sm"
            className={`border-[var(--border)] ${sortBy === 'posts' ? 'text-[var(--accent)] border-[var(--accent)]' : ''}`}
            onClick={() => {
              if (sortBy === 'posts') {
                setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
              } else {
                setSortBy('posts')
                setSortOrder('desc')
              }
            }}
          >
            <ArrowUpDown className="h-4 w-4 mr-2" />
            Посты
          </Button>
        </div>
      </div>

      {/* Tags Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--accent)]" />
        </div>
      ) : filteredTags.length === 0 ? (
        <Card className="card-cyber">
          <CardContent className="p-12 text-center">
            <Tag className="h-16 w-16 mx-auto mb-4 text-[var(--fg-muted)] opacity-50" />
            <h3 className="text-lg font-semibold mb-2">
              {searchQuery || filterType !== 'ALL' ? 'Ничего не найдено' : 'Нет тегов'}
            </h3>
            <p className="text-[var(--fg-muted)] mb-4">
              {searchQuery || filterType !== 'ALL'
                ? 'Попробуйте изменить параметры поиска'
                : 'Создайте теги для организации постов'}
            </p>
            {!searchQuery && filterType === 'ALL' && (
              <Button className="btn-cyber" onClick={openCreateDialog}>
                <Plus className="h-4 w-4 mr-2" />
                Создать тег
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredTags.map((tag) => {
            const config = tagTypeConfig[tag.type]
            const Icon = config.icon
            const tagColor = tag.color || config.color
            
            return (
              <Card 
                key={tag.id} 
                className="card-cyber group hover:border-[var(--accent)]/50 transition-all duration-300"
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center shadow-lg"
                        style={{ 
                          backgroundColor: tagColor + '20',
                          boxShadow: `0 4px 20px ${tagColor}30`
                        }}
                      >
                        <Icon className="h-5 w-5" style={{ color: tagColor }} />
                      </div>
                      <div>
                        <h3 className="font-semibold flex items-center gap-1">
                          <Hash className="h-3 w-3 text-[var(--fg-muted)]" />
                          {tag.name}
                        </h3>
                        <Badge 
                          variant="outline" 
                          className="text-xs mt-1"
                          style={{ borderColor: config.color + '50', color: config.color }}
                        >
                          {config.label}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-[var(--fg-muted)] hover:text-[var(--accent)]"
                        onClick={() => openEditDialog(tag)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-[var(--fg-muted)] hover:text-red-500"
                        onClick={() => openDeleteDialog(tag)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  {tag.description && (
                    <p className="text-sm text-[var(--fg-muted)] mb-3 line-clamp-2">
                      {tag.description}
                    </p>
                  )}
                  
                  <div className="flex items-center justify-between pt-3 border-t border-[var(--border)]">
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-[var(--fg-muted)]">/{tag.slug}</span>
                      <Badge 
                        variant="outline"
                        className="border-[var(--border)] text-[var(--fg-muted)]"
                      >
                        <FileText className="h-3 w-3 mr-1" />
                        {tag._count.posts}
                      </Badge>
                    </div>
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ 
                        backgroundColor: tagColor,
                        boxShadow: `0 0 8px ${tagColor}`
                      }}
                    />
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Create/Edit Dialog */}
      {showDialog && (
        <div 
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-[100] p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeDialog()
          }}
        >
          <Card className="card-cyber w-full max-w-lg max-h-[90vh] flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between border-b border-[var(--border)] flex-shrink-0">
              <CardTitle className="flex items-center gap-2">
                <Tag className="h-5 w-5 text-[var(--accent)]" />
                {editingTag ? 'Редактировать тег' : 'Новый тег'}
              </CardTitle>
              <Button variant="ghost" size="icon" onClick={closeDialog} className="h-8 w-8">
                <X className="h-4 w-4" />
              </Button>
            </CardHeader>
            
            <CardContent className="space-y-4 overflow-y-auto flex-1 py-4">
              {/* Preview */}
              <div className="p-4 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)]">
                <p className="text-xs text-[var(--fg-muted)] mb-2 flex items-center gap-1">
                  <Eye className="h-3 w-3" />
                  Предпросмотр
                </p>
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ 
                      backgroundColor: color + '20',
                      boxShadow: `0 2px 10px ${color}30`
                    }}
                  >
                    <TagIconPreview type={type} color={color} />
                  </div>
                  <div>
                    <p className="font-semibold flex items-center gap-1">
                      <Hash className="h-3 w-3 text-[var(--fg-muted)]" />
                      {name || 'Название тега'}
                    </p>
                    <Badge 
                      variant="outline" 
                      className="text-xs mt-1"
                      style={{ borderColor: tagTypeConfig[type].color + '50', color: tagTypeConfig[type].color }}
                    >
                      {tagTypeConfig[type].label}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Name */}
              <div>
                <Label className="text-sm text-[var(--fg-muted)]">Название *</Label>
                <Input
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="Название тега"
                  className="mt-1 bg-transparent border-[var(--border)]"
                />
              </div>

              {/* Slug */}
              <div>
                <Label className="text-sm text-[var(--fg-muted)]">URL (slug)</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="url-tega"
                    className="flex-1 bg-transparent border-[var(--border)]"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-[var(--border)]"
                    onClick={() => setSlug(generateSlug(name))}
                  >
                    Сгенерировать
                  </Button>
                </div>
                <p className="text-xs text-[var(--fg-muted)] mt-1">
                  Оставьте пустым для автоматической генерации
                </p>
              </div>

              {/* Type */}
              <div>
                <Label className="text-sm text-[var(--fg-muted)]">Тип тега</Label>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {Object.entries(tagTypeConfig).map(([key, config]) => (
                    <button
                      key={key}
                      type="button"
                      className={`p-3 rounded-lg border transition-all flex flex-col items-center gap-2 ${
                        type === key 
                          ? 'border-[var(--accent)] bg-[var(--accent)]/10' 
                          : 'border-[var(--border)] hover:border-[var(--accent)]/50'
                      }`}
                      onClick={() => setType(key as TagType)}
                    >
                      <config.icon className="h-5 w-5" style={{ color: config.color }} />
                      <span className="text-xs font-medium">{config.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Color */}
              <div>
                <Label className="text-sm text-[var(--fg-muted)]">Цвет</Label>
                
                {/* Color presets */}
                <div className="grid grid-cols-6 gap-2 mt-2 mb-3">
                  {colorPresets.map((preset) => (
                    <button
                      key={preset.color}
                      type="button"
                      className={`w-full aspect-square rounded-lg transition-transform hover:scale-110 relative ${color === preset.color ? 'ring-2 ring-white ring-offset-2 ring-offset-[var(--bg)]' : ''}`}
                      style={{ backgroundColor: preset.color }}
                      onClick={() => setColor(preset.color)}
                      title={preset.name}
                    >
                      {color === preset.color && (
                        <Check className="absolute inset-0 m-auto h-4 w-4 text-white" />
                      )}
                    </button>
                  ))}
                </div>

                {/* Custom color input */}
                <div className="flex gap-2">
                  <div 
                    className="w-12 h-10 rounded-lg border border-[var(--border)] overflow-hidden"
                    style={{ backgroundColor: color }}
                  >
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>
                  <Input
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    placeholder="#00ff41"
                    className="flex-1 bg-transparent border-[var(--border)] font-mono"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <Label className="text-sm text-[var(--fg-muted)]">Описание</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Краткое описание тега..."
                  className="mt-1 bg-transparent border-[var(--border)] min-h-[80px] resize-none"
                  maxLength={200}
                />
                <p className="text-xs text-[var(--fg-muted)] mt-1 text-right">
                  {description.length}/200
                </p>
              </div>
            </CardContent>

            <div className="flex gap-2 p-4 border-t border-[var(--border)] flex-shrink-0">
              <Button 
                variant="outline" 
                onClick={closeDialog}
                className="flex-1 border-[var(--border)]"
              >
                Отмена
              </Button>
              <Button 
                onClick={handleSave} 
                disabled={saving || !name.trim()}
                className="flex-1 btn-cyber"
              >
                {saving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    Сохранение...
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    {editingTag ? 'Сохранить' : 'Создать'}
                  </>
                )}
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="bg-[var(--bg)] border-[var(--border)]">
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить тег?</AlertDialogTitle>
            <AlertDialogDescription>
              Вы уверены, что хотите удалить тег <strong className="text-[var(--accent)]">#{tagToDelete?.name}</strong>? 
              {tagToDelete?._count.posts && tagToDelete._count.posts > 0 && (
                <span className="block mt-2 text-yellow-500">
                  Этот тег используется в {tagToDelete._count.posts} постах. Посты не будут удалены.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-[var(--border)]">Отмена</AlertDialogCancel>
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
