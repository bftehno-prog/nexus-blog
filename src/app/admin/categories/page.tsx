'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { 
  Plus, 
  Edit, 
  Trash2, 
  FolderOpen, 
  Palette,
  FileText,
  Eye,
  ArrowUpDown,
  Search,
  X,
  Check,
  Sparkles,
  Hash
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
import { toast } from 'sonner'
import { generateSlug } from '@/lib/blog'

interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  color: string
  createdAt: string
  _count: { posts: number }
}

// Color presets with names
const colorPresets = [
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
  { name: 'Сланцевый', color: '#475569' },
]

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [showDialog, setShowDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [color, setColor] = useState('#6366f1')
  const [saving, setSaving] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'name' | 'posts' | 'created'>('created')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  useEffect(() => {
    fetchCategories()
  }, [])

  async function fetchCategories() {
    setLoading(true)
    try {
      const res = await fetch('/api/categories')
      const data = await res.json()
      if (data.success) {
        setCategories(data.data)
      }
    } catch (error) {
      console.error('Error fetching categories:', error)
      toast.error('Ошибка загрузки категорий')
    } finally {
      setLoading(false)
    }
  }

  const openCreateDialog = () => {
    setEditingCategory(null)
    setName('')
    setSlug('')
    setDescription('')
    setColor('#6366f1')
    setShowDialog(true)
  }

  const openEditDialog = (category: Category) => {
    setEditingCategory(category)
    setName(category.name)
    setSlug(category.slug)
    setDescription(category.description || '')
    setColor(category.color)
    setShowDialog(true)
  }

  const openDeleteDialog = (category: Category) => {
    setCategoryToDelete(category)
    setShowDeleteDialog(true)
  }

  // Auto-generate slug from name
  const handleNameChange = (value: string) => {
    setName(value)
    if (!editingCategory && !slug) {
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
      const url = editingCategory
        ? `/api/categories/${editingCategory.id}`
        : '/api/categories'
      const method = editingCategory ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name, 
          slug: slug || generateSlug(name), 
          description, 
          color 
        })
      })

      const data = await res.json()

      if (data.success) {
        toast.success(editingCategory ? 'Категория обновлена' : 'Категория создана')
        setShowDialog(false)
        fetchCategories()
      } else {
        toast.error(data.error || 'Ошибка сохранения категории')
      }
    } catch (error) {
      toast.error('Ошибка сохранения категории')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!categoryToDelete) return

    try {
      const res = await fetch(`/api/categories/${categoryToDelete.id}`, { method: 'DELETE' })
      const data = await res.json()

      if (data.success) {
        toast.success('Категория удалена')
        setCategories(categories.filter(c => c.id !== categoryToDelete.id))
        setShowDeleteDialog(false)
        setCategoryToDelete(null)
      } else {
        toast.error(data.error || 'Ошибка удаления категории')
      }
    } catch (error) {
      toast.error('Ошибка удаления категории')
    }
  }

  // Filter and sort categories
  const filteredCategories = categories
    .filter(c => 
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.description && c.description.toLowerCase().includes(searchQuery.toLowerCase()))
    )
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

  const totalPosts = categories.reduce((sum, c) => sum + c._count.posts, 0)

  // Close dialog handler
  const closeDialog = useCallback(() => {
    setShowDialog(false)
    setEditingCategory(null)
  }, [])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Категории</h1>
          <p className="text-[var(--fg-muted)] text-sm">
            Организуйте ваши посты по темам
          </p>
        </div>
        <Button className="btn-cyber" onClick={openCreateDialog}>
          <Plus className="h-4 w-4 mr-2" />
          Новая категория
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="card-cyber">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-[var(--accent)]/10 flex items-center justify-center">
              <FolderOpen className="h-6 w-6 text-[var(--accent)]" />
            </div>
            <div>
              <p className="text-2xl font-bold">{categories.length}</p>
              <p className="text-sm text-[var(--fg-muted)]">Категорий</p>
            </div>
          </CardContent>
        </Card>
        <Card className="card-cyber">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-green-500/10 flex items-center justify-center">
              <FileText className="h-6 w-6 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalPosts}</p>
              <p className="text-sm text-[var(--fg-muted)]">Всего постов</p>
            </div>
          </CardContent>
        </Card>
        <Card className="card-cyber">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-purple-500/10 flex items-center justify-center">
              <Sparkles className="h-6 w-6 text-purple-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {categories.length > 0 ? Math.round(totalPosts / categories.length) : 0}
              </p>
              <p className="text-sm text-[var(--fg-muted)]">Среднее постов</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Sort */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)]" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Поиск категорий..."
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

      {/* Categories Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--accent)]" />
        </div>
      ) : filteredCategories.length === 0 ? (
        <Card className="card-cyber">
          <CardContent className="p-12 text-center">
            <FolderOpen className="h-16 w-16 mx-auto mb-4 text-[var(--fg-muted)] opacity-50" />
            <h3 className="text-lg font-semibold mb-2">
              {searchQuery ? 'Ничего не найдено' : 'Нет категорий'}
            </h3>
            <p className="text-[var(--fg-muted)] mb-4">
              {searchQuery 
                ? 'Попробуйте изменить поисковый запрос' 
                : 'Создайте категории для организации постов'}
            </p>
            {!searchQuery && (
              <Button className="btn-cyber" onClick={openCreateDialog}>
                <Plus className="h-4 w-4 mr-2" />
                Создать категорию
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredCategories.map((category) => (
            <Card 
              key={category.id} 
              className="card-cyber group hover:border-[var(--accent)]/50 transition-all duration-300"
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg"
                      style={{ 
                        backgroundColor: category.color,
                        boxShadow: `0 4px 20px ${category.color}40`
                      }}
                    >
                      {category.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{category.name}</h3>
                      <p className="text-sm text-[var(--fg-muted)] flex items-center gap-1">
                        <Hash className="h-3 w-3" />
                        {category.slug}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-[var(--fg-muted)] hover:text-[var(--accent)]"
                      onClick={() => openEditDialog(category)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-[var(--fg-muted)] hover:text-red-500"
                      onClick={() => openDeleteDialog(category)}
                      disabled={category._count.posts > 0}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                
                {category.description && (
                  <p className="text-sm text-[var(--fg-muted)] mb-3 line-clamp-2">
                    {category.description}
                  </p>
                )}
                
                <div className="flex items-center justify-between pt-3 border-t border-[var(--border)]">
                  <Badge 
                    variant="outline"
                    className="border-[var(--border)] text-[var(--fg-muted)]"
                  >
                    <FileText className="h-3 w-3 mr-1" />
                    {category._count.posts} {category._count.posts === 1 ? 'пост' : 
                      category._count.posts > 1 && category._count.posts < 5 ? 'поста' : 'постов'}
                  </Badge>
                  <div 
                    className="w-4 h-4 rounded-full"
                    style={{ 
                      backgroundColor: category.color,
                      boxShadow: `0 0 10px ${category.color}`
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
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
                <Palette className="h-5 w-5 text-[var(--accent)]" />
                {editingCategory ? 'Редактировать категорию' : 'Новая категория'}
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
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold"
                    style={{ 
                      backgroundColor: color,
                      boxShadow: `0 2px 10px ${color}40`
                    }}
                  >
                    {(name || 'А').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold">{name || 'Название категории'}</p>
                    <p className="text-sm text-[var(--fg-muted)]">/{slug || 'slug'}</p>
                  </div>
                </div>
              </div>

              {/* Name */}
              <div>
                <Label className="text-sm text-[var(--fg-muted)]">Название *</Label>
                <Input
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="Название категории"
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
                    placeholder="url-kategorii"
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

              {/* Description */}
              <div>
                <Label className="text-sm text-[var(--fg-muted)]">Описание</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Краткое описание категории..."
                  className="mt-1 bg-transparent border-[var(--border)] min-h-[80px] resize-none"
                  maxLength={200}
                />
                <p className="text-xs text-[var(--fg-muted)] mt-1 text-right">
                  {description.length}/200
                </p>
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
                    placeholder="#6366f1"
                    className="flex-1 bg-transparent border-[var(--border)] font-mono"
                  />
                </div>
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
                    {editingCategory ? 'Сохранить' : 'Создать'}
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
            <AlertDialogTitle>Удалить категорию?</AlertDialogTitle>
            <AlertDialogDescription>
              {categoryToDelete?._count.posts && categoryToDelete._count.posts > 0 ? (
                <span className="text-red-400">
                  В категории {categoryToDelete._count.posts} постов. 
                  Сначала переместите посты в другую категорию или удалите их.
                </span>
              ) : (
                `Вы уверены, что хотите удалить "${categoryToDelete?.name}"? Это действие нельзя отменить.`
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-[var(--border)]">Отмена</AlertDialogCancel>
            {(!categoryToDelete?._count.posts || categoryToDelete._count.posts === 0) && (
              <AlertDialogAction
                onClick={handleDelete}
                className="bg-red-600 hover:bg-red-700"
              >
                Удалить
              </AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
