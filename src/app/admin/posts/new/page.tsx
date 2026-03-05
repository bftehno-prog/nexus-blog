'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, Save, Eye, Loader2, ImageIcon, FileImage, Settings, ChevronDown, ChevronUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import { generateSlug } from '@/lib/blog'
import { MediaPicker } from '@/components/admin/MediaPicker'
import { MarkdownEditor } from '@/components/admin/MarkdownEditor'

interface Category {
  id: string
  name: string
  slug: string
  color: string
}

interface Tag {
  id: string
  name: string
  slug: string
}

export default function NewPostPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [tags, setTags] = useState<Tag[]>([])
  const [showMediaPicker, setShowMediaPicker] = useState(false)
  const [mediaPickerMode, setMediaPickerMode] = useState<'cover' | 'content'>('cover')
  const [showAdvanced, setShowAdvanced] = useState(false)
  
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [content, setContent] = useState(`# Заголовок поста

Напишите ваш контент здесь, используя **Markdown**.

## Возможности

- Полная поддержка Markdown
- Подсветка кода
- Изображения и ссылки

\`\`\`javascript
// Блоки кода с подсветкой
const greeting = "Привет, мир!";
console.log(greeting);
\`\`\`

[Ссылка на пример](https://example.com)
`)
  const [coverImage, setCoverImage] = useState('')
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED'>('DRAFT')
  const [featured, setFeatured] = useState(false)
  const [categoryId, setCategoryId] = useState('none')
  const [selectedTags, setSelectedTags] = useState<string[]>([])

  useEffect(() => {
    async function fetchData() {
      try {
        const [catRes, tagRes] = await Promise.all([
          fetch('/api/categories'),
          fetch('/api/tags')
        ])
        
        if (catRes.ok) {
          const catData = await catRes.json()
          setCategories(catData.data)
        }
        
        if (tagRes.ok) {
          const tagData = await tagRes.json()
          setTags(tagData.data)
        }
      } catch (error) {
        console.error('Ошибка загрузки данных:', error)
      }
    }
    
    fetchData()
  }, [])

  useEffect(() => {
    if (title && !slug) {
      setSlug(generateSlug(title))
    }
  }, [title, slug])

  const handleSave = async (publish = false) => {
    if (!title.trim()) {
      toast.error('Заголовок обязателен')
      return
    }

    if (!content.trim()) {
      toast.error('Содержимое обязательно')
      return
    }

    setLoading(true)
    
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          slug: slug || generateSlug(title),
          excerpt,
          content,
          coverImage,
          status: publish ? 'PUBLISHED' : status,
          featured,
          categoryId: categoryId === 'none' ? null : categoryId || null,
          tagIds: selectedTags,
          authorId: 'admin@nexus.local'
        })
      })

      const data = await res.json()

      if (data.success) {
        toast.success(publish ? 'Пост опубликован!' : 'Пост сохранён как черновик')
        router.push('/admin/posts')
      } else {
        toast.error(data.error || 'Ошибка сохранения поста')
      }
    } catch (error) {
      console.error('Ошибка сохранения:', error)
      toast.error('Ошибка сохранения поста')
    } finally {
      setLoading(false)
    }
  }

  const openCoverPicker = () => {
    setMediaPickerMode('cover')
    setShowMediaPicker(true)
  }

  const openContentPicker = () => {
    setMediaPickerMode('content')
    setShowMediaPicker(true)
  }

  const handleMediaSelect = (url: string, alt?: string) => {
    if (mediaPickerMode === 'cover') {
      setCoverImage(url)
    } else {
      // Insert image markdown at cursor position
      const imageMarkdown = `\n\n![${alt || 'image'}](${url})\n\n`
      setContent(prev => prev + imageMarkdown)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] pb-8">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-[var(--bg)]/95 backdrop-blur-sm border-b border-[var(--border)]">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/admin/posts">
                <Button variant="ghost" size="sm" className="text-[var(--fg-muted)]">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Назад
                </Button>
              </Link>
              <div>
                <h1 className="font-display text-xl font-bold">Новый пост</h1>
                <p className="text-xs text-[var(--fg-muted)]">Создание новой статьи</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => handleSave(false)}
                disabled={loading}
                className="border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                Сохранить черновик
              </Button>
              <Button
                className="btn-cyber"
                onClick={() => handleSave(true)}
                disabled={loading}
              >
                {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Eye className="h-4 w-4 mr-2" />}
                Опубликовать
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-6">
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          {/* Main Editor */}
          <div className="xl:col-span-3 space-y-6">
            {/* Title Card */}
            <Card className="card-cyber">
              <CardContent className="p-6">
                <Input
                  placeholder="Заголовок поста..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="text-3xl font-display font-bold border-0 shadow-none focus-visible:ring-0 p-0 bg-transparent h-auto placeholder:text-[var(--fg-muted)]/40"
                />
                {title && (
                  <p className="text-sm text-[var(--fg-muted)] mt-2">
                    slug: <span className="text-[var(--accent)]">{slug || generateSlug(title)}</span>
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Cover Image */}
            <Card className="card-cyber overflow-hidden">
              <CardContent className="p-0">
                {coverImage ? (
                  <div className="relative aspect-[2/1]">
                    <Image
                      src={coverImage}
                      alt="Обложка"
                      fill
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                      <div className="flex gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={openCoverPicker}
                          className="bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white border-0"
                        >
                          <ImageIcon className="h-4 w-4 mr-2" />
                          Изменить
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setCoverImage('')}
                          className="bg-red-500/80 hover:bg-red-600 text-white border-0"
                        >
                          Удалить
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div 
                    className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-[var(--border)] rounded-lg m-4 cursor-pointer hover:border-[var(--accent)] transition-colors"
                    onClick={openCoverPicker}
                  >
                    <ImageIcon className="h-12 w-12 text-[var(--fg-muted)]/40 mb-3" />
                    <p className="text-[var(--fg-muted)] font-medium">Добавить обложку</p>
                    <p className="text-sm text-[var(--fg-muted)]/60">Рекомендуемый размер: 1920×1080</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Markdown Editor */}
            <Card className="card-cyber">
              <CardContent className="p-0">
                <MarkdownEditor
                  value={content}
                  onChange={setContent}
                  placeholder="Напишите ваш пост в Markdown..."
                  className="border-0 rounded-none"
                  onInsertImage={openContentPicker}
                />
              </CardContent>
            </Card>

            {/* Excerpt */}
            <Card className="card-cyber">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <FileImage className="h-4 w-4 text-[var(--accent)]" />
                  Краткое описание (для SEO)
                </CardTitle>
                <CardDescription>
                  Будет отображаться в превью поста и поисковых системах
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Краткое описание поста..."
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  className="bg-transparent border-[var(--border)] min-h-[80px] resize-none"
                  maxLength={300}
                />
                <p className="text-xs text-[var(--fg-muted)] mt-2 text-right">
                  {excerpt.length}/300 символов
                </p>
              </CardContent>
            </Card>

            {/* Advanced Settings */}
            <Card className="card-cyber">
              <button
                className="w-full p-4 flex items-center justify-between text-left"
                onClick={() => setShowAdvanced(!showAdvanced)}
              >
                <div className="flex items-center gap-2">
                  <Settings className="h-4 w-4 text-[var(--accent)]" />
                  <span className="font-medium">Расширенные настройки</span>
                </div>
                {showAdvanced ? (
                  <ChevronUp className="h-4 w-4 text-[var(--fg-muted)]" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-[var(--fg-muted)]" />
                )}
              </button>
              {showAdvanced && (
                <CardContent className="pt-0 border-t border-[var(--border)]">
                  <div className="pt-4 space-y-4">
                    <div>
                      <Label className="text-sm text-[var(--fg-muted)]">URL (slug)</Label>
                      <Input
                        placeholder="url-posta"
                        value={slug}
                        onChange={(e) => setSlug(e.target.value)}
                        className="mt-1 bg-transparent border-[var(--border)]"
                      />
                      <p className="text-xs text-[var(--fg-muted)] mt-1">
                        Оставьте пустым для автоматической генерации
                      </p>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status */}
            <Card className="card-cyber">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Статус</CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={status} onValueChange={(v: 'DRAFT' | 'PUBLISHED') => setStatus(v)}>
                  <SelectTrigger className="bg-transparent border-[var(--border)]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DRAFT">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-yellow-500" />
                        Черновик
                      </div>
                    </SelectItem>
                    <SelectItem value="PUBLISHED">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-green-500" />
                        Опубликовано
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            {/* Featured */}
            <Card className="card-cyber">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Избранный пост</Label>
                    <p className="text-xs text-[var(--fg-muted)]">Показывать на главной</p>
                  </div>
                  <Switch checked={featured} onCheckedChange={setFeatured} />
                </div>
              </CardContent>
            </Card>

            {/* Category */}
            <Card className="card-cyber">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Категория</CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger className="bg-transparent border-[var(--border)]">
                    <SelectValue placeholder="Выберите категорию" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Без категории</SelectItem>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        <div className="flex items-center gap-2">
                          <span
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: cat.color, boxShadow: `0 0 8px ${cat.color}` }}
                          />
                          {cat.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            {/* Tags */}
            <Card className="card-cyber">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Теги</CardTitle>
              </CardHeader>
              <CardContent>
                {tags.length > 0 ? (
                  <div className="flex flex-wrap gap-2 max-h-64 overflow-y-auto">
                    {tags.map((tag) => (
                      <Badge
                        key={tag.id}
                        variant={selectedTags.includes(tag.id) ? 'default' : 'outline'}
                        className={`cursor-pointer transition-all ${
                          selectedTags.includes(tag.id) 
                            ? 'bg-[var(--accent)] text-[var(--bg)] hover:bg-[var(--accent)]/80' 
                            : 'border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                        }`}
                        onClick={() => {
                          setSelectedTags(
                            selectedTags.includes(tag.id)
                              ? selectedTags.filter(t => t !== tag.id)
                              : [...selectedTags, tag.id]
                          )
                        }}
                      >
                        #{tag.name}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[var(--fg-muted)]">Нет доступных тегов</p>
                )}
                {selectedTags.length > 0 && (
                  <p className="text-xs text-[var(--fg-muted)] mt-2">
                    Выбрано: {selectedTags.length}
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Quick Tips */}
            <Card className="card-cyber bg-[var(--accent)]/5 border-[var(--accent)]/20">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-[var(--accent)]">Подсказки</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-[var(--fg-muted)] space-y-2">
                <p><kbd className="px-1.5 py-0.5 bg-[var(--bg-secondary)] rounded text-[10px]">Ctrl+B</kbd> Жирный</p>
                <p><kbd className="px-1.5 py-0.5 bg-[var(--bg-secondary)] rounded text-[10px]">Ctrl+I</kbd> Курсив</p>
                <p><kbd className="px-1.5 py-0.5 bg-[var(--bg-secondary)] rounded text-[10px]">Ctrl+K</kbd> Ссылка</p>
                <p><kbd className="px-1.5 py-0.5 bg-[var(--bg-secondary)] rounded text-[10px]">Ctrl+1-3</kbd> Заголовки</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Media Picker Modal */}
      <MediaPicker
        open={showMediaPicker}
        onClose={() => setShowMediaPicker(false)}
        onSelect={handleMediaSelect}
      />
    </div>
  )
}
