'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Image from 'next/image'
import { 
  Upload, 
  Trash2, 
  Image as ImageIcon, 
  Loader2, 
  X, 
  Check,
  Copy,
  Search,
  Grid3X3,
  Grid2X2,
  List,
  FileText,
  FileVideo,
  File,
  Download,
  ExternalLink,
  Calendar,
  HardDrive,
  FileType,
  Eye,
  CheckCircle,
  XCircle,
  MoreVertical,
  FolderOpen
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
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
import { cn } from '@/lib/utils'

interface MediaItem {
  id: string
  filename: string
  originalName: string
  mimeType: string
  size: number
  url: string
  alt: string | null
  createdAt: string
  uploader: {
    id: string
    name: string | null
    email: string
  }
}

interface MediaResponse {
  success: boolean
  data: {
    media: MediaItem[]
    pagination: {
      page: number
      perPage: number
      totalItems: number
      totalPages: number
      hasNext: boolean
      hasPrev: boolean
    }
  }
}

type ViewMode = 'grid-small' | 'grid-medium' | 'grid-large'
type FileType = 'all' | 'image' | 'video' | 'document'

// File type helpers
const getFileType = (mimeType: string): 'image' | 'video' | 'document' => {
  if (mimeType.startsWith('image/')) return 'image'
  if (mimeType.startsWith('video/')) return 'video'
  return 'document'
}

const getFileIcon = (mimeType: string) => {
  const type = getFileType(mimeType)
  switch (type) {
    case 'image': return ImageIcon
    case 'video': return FileVideo
    default: return FileText
  }
}

const formatSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`
}

const formatDate = (date: string): string => {
  return new Date(date).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export default function MediaLibraryPage() {
  const [media, setMedia] = useState<MediaItem[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadQueue, setUploadQueue] = useState<{ name: string; progress: number }[]>([])
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)
  const [page, setPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [fileType, setFileType] = useState<FileType>('all')
  const [viewMode, setViewMode] = useState<ViewMode>('grid-medium')
  const [dragActive, setDragActive] = useState(false)
  const [editAlt, setEditAlt] = useState('')
  
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const [pagination, setPagination] = useState({
    totalItems: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false
  })

  const fetchMedia = useCallback(async () => {
    setLoading(true)
    try {
      const typeParam = fileType === 'all' ? '' : `&type=${fileType}`
      const res = await fetch(`/api/media?page=${page}&perPage=30${typeParam}`)
      const data: MediaResponse = await res.json()
      
      if (data.success) {
        let filteredMedia = data.data.media
        
        // Client-side search (server search could be implemented)
        if (searchQuery) {
          const query = searchQuery.toLowerCase()
          filteredMedia = filteredMedia.filter(item => 
            item.originalName.toLowerCase().includes(query) ||
            (item.alt && item.alt.toLowerCase().includes(query))
          )
        }
        
        setMedia(filteredMedia)
        setPagination(data.data.pagination)
      }
    } catch (error) {
      console.error('Error fetching media:', error)
      toast.error('Ошибка загрузки медиа')
    } finally {
      setLoading(false)
    }
  }, [page, fileType, searchQuery])

  useEffect(() => {
    fetchMedia()
  }, [fetchMedia])

  // Drag and drop handlers
  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files)
    }
  }, [])

  const handleFiles = async (files: FileList) => {
    const validFiles = Array.from(files).filter(file => {
      const isValidType = file.type.startsWith('image/') || file.type.startsWith('video/')
      const isValidSize = file.size <= 50 * 1024 * 1024 // 50MB max
      
      if (!isValidType) {
        toast.error(`${file.name}: Неподдерживаемый тип файла`)
        return false
      }
      if (!isValidSize) {
        toast.error(`${file.name}: Файл слишком большой (макс. 50MB)`)
        return false
      }
      return true
    })

    if (validFiles.length === 0) return

    setUploading(true)
    setUploadQueue(validFiles.map(f => ({ name: f.name, progress: 0 })))

    let successCount = 0
    
    for (let i = 0; i < validFiles.length; i++) {
      const file = validFiles[i]
      
      try {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('uploaderId', 'admin@nexus.local')

        const res = await fetch('/api/media', {
          method: 'POST',
          body: formData
        })

        const data = await res.json()
        
        if (data.success) {
          successCount++
          setUploadQueue(prev => prev.map((item, idx) => 
            idx === i ? { ...item, progress: 100 } : item
          ))
        } else {
          toast.error(`Ошибка загрузки ${file.name}: ${data.error}`)
        }
        
        setUploadProgress(((i + 1) / validFiles.length) * 100)
      } catch (error) {
        toast.error(`Ошибка загрузки ${file.name}`)
      }
    }

    if (successCount > 0) {
      toast.success(`Загружено ${successCount} из ${validFiles.length} файлов`)
      fetchMedia()
    }
    
    setTimeout(() => {
      setUploading(false)
      setUploadProgress(0)
      setUploadQueue([])
    }, 500)
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    await handleFiles(files)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleDelete = async () => {
    if (!selectedMedia) return

    try {
      const res = await fetch(`/api/media/${selectedMedia.id}`, {
        method: 'DELETE'
      })

      const data = await res.json()

      if (data.success) {
        toast.success('Файл удалён')
        setSelectedMedia(null)
        setShowDeleteDialog(false)
        fetchMedia()
      } else {
        toast.error(data.error || 'Ошибка удаления')
      }
    } catch (error) {
      toast.error('Ошибка удаления')
    }
  }

  const handleUpdateAlt = async () => {
    if (!selectedMedia) return
    
    try {
      const res = await fetch(`/api/media/${selectedMedia.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alt: editAlt })
      })

      const data = await res.json()

      if (data.success) {
        toast.success('Описание обновлено')
        setSelectedMedia({ ...selectedMedia, alt: editAlt })
        fetchMedia()
      } else {
        toast.error(data.error || 'Ошибка обновления')
      }
    } catch (error) {
      toast.error('Ошибка обновления')
    }
  }

  const copyToClipboard = (text: string, label: string = 'Скопировано') => {
    navigator.clipboard.writeText(text)
    toast.success(label)
  }

  const openDetails = (item: MediaItem) => {
    setSelectedMedia(item)
    setEditAlt(item.alt || '')
    setShowDetailsDialog(true)
  }

  // Stats
  const totalSize = media.reduce((sum, item) => sum + item.size, 0)
  const imageCount = media.filter(m => getFileType(m.mimeType) === 'image').length
  const videoCount = media.filter(m => getFileType(m.mimeType) === 'video').length

  // Grid columns based on view mode
  const gridCols = {
    'grid-small': 'grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8',
    'grid-medium': 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6',
    'grid-large': 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Медиабиблиотека</h1>
          <p className="text-[var(--fg-muted)] text-sm">
            Управление изображениями и файлами
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            className="btn-cyber"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Загрузка...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                Загрузить
              </>
            )}
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            multiple
            className="hidden"
            onChange={handleUpload}
            disabled={uploading}
          />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="card-cyber">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-[var(--accent)]/10 flex items-center justify-center">
              <FolderOpen className="h-6 w-6 text-[var(--accent)]" />
            </div>
            <div>
              <p className="text-2xl font-bold">{pagination.totalItems}</p>
              <p className="text-sm text-[var(--fg-muted)]">Всего файлов</p>
            </div>
          </CardContent>
        </Card>
        <Card className="card-cyber">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-green-500/10 flex items-center justify-center">
              <ImageIcon className="h-6 w-6 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{imageCount}</p>
              <p className="text-sm text-[var(--fg-muted)]">Изображений</p>
            </div>
          </CardContent>
        </Card>
        <Card className="card-cyber">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-purple-500/10 flex items-center justify-center">
              <FileVideo className="h-6 w-6 text-purple-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{videoCount}</p>
              <p className="text-sm text-[var(--fg-muted)]">Видео</p>
            </div>
          </CardContent>
        </Card>
        <Card className="card-cyber">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-orange-500/10 flex items-center justify-center">
              <HardDrive className="h-6 w-6 text-orange-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{formatSize(totalSize)}</p>
              <p className="text-sm text-[var(--fg-muted)]">Общий размер</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upload Zone */}
      <Card 
        className={cn(
          "card-cyber transition-all duration-300",
          dragActive && "border-[var(--accent)] bg-[var(--accent)]/5"
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <CardContent className="p-6">
          {uploading ? (
            <div className="space-y-4">
              <div className="flex items-center justify-center">
                <Loader2 className="h-10 w-10 text-[var(--accent)] animate-spin" />
              </div>
              <div className="w-full bg-[var(--bg-secondary)] rounded-full h-2 overflow-hidden">
                <div 
                  className="h-full bg-[var(--accent)] transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <div className="max-h-32 overflow-y-auto space-y-1">
                {uploadQueue.map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <span className="text-[var(--fg-muted)] truncate">{item.name}</span>
                    {item.progress === 100 ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center cursor-pointer py-8">
              <div className={cn(
                "w-16 h-16 rounded-xl flex items-center justify-center mb-4 transition-colors",
                dragActive ? "bg-[var(--accent)]/20" : "bg-[var(--bg-secondary)]"
              )}>
                <Upload className={cn(
                  "h-8 w-8 transition-colors",
                  dragActive ? "text-[var(--accent)]" : "text-[var(--fg-muted)]"
                )} />
              </div>
              <p className="text-center font-medium">
                {dragActive ? 'Отпустите для загрузки' : 'Перетащите файлы сюда'}
              </p>
              <p className="text-sm text-[var(--fg-muted)] mt-1">
                или нажмите «Загрузить» выше
              </p>
              <p className="text-xs text-[var(--fg-muted)]/60 mt-2">
                PNG, JPG, GIF, WebP, SVG, MP4, WebM (макс. 50MB)
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)]" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Поиск файлов..."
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
        
        <Select value={fileType} onValueChange={(v) => setFileType(v as FileType)}>
          <SelectTrigger className="w-[140px] bg-transparent border-[var(--border)]">
            <FileType className="h-4 w-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Все файлы</SelectItem>
            <SelectItem value="image">Изображения</SelectItem>
            <SelectItem value="video">Видео</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex border border-[var(--border)] rounded-lg overflow-hidden">
          <Button
            variant={viewMode === 'grid-small' ? 'default' : 'ghost'}
            size="icon"
            className={cn(
              "rounded-none h-9 w-9",
              viewMode === 'grid-small' && "bg-[var(--accent)] text-[var(--bg)]"
            )}
            onClick={() => setViewMode('grid-small')}
          >
            <Grid3X3 className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'grid-medium' ? 'default' : 'ghost'}
            size="icon"
            className={cn(
              "rounded-none h-9 w-9 border-x border-[var(--border)]",
              viewMode === 'grid-medium' && "bg-[var(--accent)] text-[var(--bg)]"
            )}
            onClick={() => setViewMode('grid-medium')}
          >
            <Grid2X2 className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'grid-large' ? 'default' : 'ghost'}
            size="icon"
            className={cn(
              "rounded-none h-9 w-9",
              viewMode === 'grid-large' && "bg-[var(--accent)] text-[var(--bg)]"
            )}
            onClick={() => setViewMode('grid-large')}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Media Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--accent)]" />
        </div>
      ) : media.length === 0 ? (
        <Card className="card-cyber">
          <CardContent className="py-16 text-center">
            <ImageIcon className="h-20 w-20 mx-auto text-[var(--fg-muted)] opacity-30 mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              {searchQuery || fileType !== 'all' ? 'Ничего не найдено' : 'Нет файлов'}
            </h3>
            <p className="text-[var(--fg-muted)] mb-4">
              {searchQuery || fileType !== 'all'
                ? 'Попробуйте изменить параметры поиска'
                : 'Загрузите изображения и видео для использования в постах'}
            </p>
            {!searchQuery && fileType === 'all' && (
              <Button className="btn-cyber" onClick={() => fileInputRef.current?.click()}>
                <Upload className="h-4 w-4 mr-2" />
                Загрузить файлы
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className={cn("grid gap-3", gridCols[viewMode])}>
          {media.map((item) => {
            const FileIcon = getFileIcon(item.mimeType)
            const isImage = getFileType(item.mimeType) === 'image'
            
            return (
              <Card 
                key={item.id} 
                className={cn(
                  "card-cyber cursor-pointer overflow-hidden group transition-all duration-300",
                  selectedMedia?.id === item.id && "ring-2 ring-[var(--accent)]"
                )}
                onClick={() => setSelectedMedia(item)}
                onDoubleClick={() => openDetails(item)}
              >
                <div className={cn(
                  "relative bg-[var(--bg-secondary)]",
                  viewMode === 'grid-large' ? "aspect-[2/1]" : "aspect-square"
                )}>
                  {isImage ? (
                    <Image
                      src={item.url}
                      alt={item.alt || item.originalName}
                      fill
                      className="object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-[var(--bg-secondary)]">
                      <FileIcon className="h-8 w-8 text-[var(--fg-muted)]" />
                    </div>
                  )}
                  
                  {/* Overlay on hover */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="h-8 w-8 p-0 bg-white/20 backdrop-blur-sm hover:bg-white/30 border-0"
                      onClick={(e) => {
                        e.stopPropagation()
                        openDetails(item)
                      }}
                    >
                      <Eye className="h-4 w-4 text-white" />
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="h-8 w-8 p-0 bg-white/20 backdrop-blur-sm hover:bg-white/30 border-0"
                      onClick={(e) => {
                        e.stopPropagation()
                        copyToClipboard(item.url, 'URL скопирован')
                      }}
                    >
                      <Copy className="h-4 w-4 text-white" />
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="h-8 w-8 p-0 bg-red-500/80 hover:bg-red-600 border-0"
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedMedia(item)
                        setShowDeleteDialog(true)
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-white" />
                    </Button>
                  </div>
                  
                  {/* Selected indicator */}
                  {selectedMedia?.id === item.id && (
                    <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[var(--accent)] flex items-center justify-center">
                      <Check className="h-4 w-4 text-white" />
                    </div>
                  )}
                </div>
                
                {/* File info (only for large view) */}
                {viewMode === 'grid-large' && (
                  <CardContent className="p-2">
                    <p className="text-xs truncate">{item.originalName}</p>
                    <p className="text-xs text-[var(--fg-muted)]">{formatSize(item.size)}</p>
                  </CardContent>
                )}
              </Card>
            )
          })}
        </div>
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
          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
              const pageNum = i + 1
              return (
                <Button
                  key={pageNum}
                  variant={page === pageNum ? 'default' : 'outline'}
                  size="sm"
                  className={cn(
                    "h-8 w-8 p-0",
                    page === pageNum 
                      ? "bg-[var(--accent)] text-[var(--bg)]" 
                      : "border-[var(--border)]"
                  )}
                  onClick={() => setPage(pageNum)}
                >
                  {pageNum}
                </Button>
              )
            })}
            {pagination.totalPages > 5 && (
              <span className="text-[var(--fg-muted)] px-2">...</span>
            )}
          </div>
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

      {/* Details Dialog */}
      <AlertDialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <AlertDialogContent className="bg-[var(--bg)] border-[var(--border)] max-w-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-[var(--accent)]" />
              Детали файла
            </AlertDialogTitle>
          </AlertDialogHeader>
          
          {selectedMedia && (
            <div className="space-y-4">
              {/* Preview */}
              <div className="relative aspect-video rounded-lg overflow-hidden bg-[var(--bg-secondary)]">
                {getFileType(selectedMedia.mimeType) === 'image' ? (
                  <Image
                    src={selectedMedia.url}
                    alt={selectedMedia.alt || selectedMedia.originalName}
                    fill
                    className="object-contain"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    {getFileIcon(selectedMedia.mimeType) === FileVideo ? (
                      <video 
                        src={selectedMedia.url} 
                        controls 
                        className="max-w-full max-h-full"
                      />
                    ) : (
                      <FileText className="h-16 w-16 text-[var(--fg-muted)]" />
                    )}
                  </div>
                )}
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-1">
                  <Label className="text-[var(--fg-muted)]">Имя файла</Label>
                  <p className="truncate font-mono text-xs bg-[var(--bg-secondary)] p-2 rounded">
                    {selectedMedia.originalName}
                  </p>
                </div>
                <div className="space-y-1">
                  <Label className="text-[var(--fg-muted)]">Тип</Label>
                  <Badge variant="outline" className="border-[var(--border)]">
                    {selectedMedia.mimeType}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <Label className="text-[var(--fg-muted)]">Размер</Label>
                  <p>{formatSize(selectedMedia.size)}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-[var(--fg-muted)]">Загружен</Label>
                  <p className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {formatDate(selectedMedia.createdAt)}
                  </p>
                </div>
              </div>

              {/* Alt Text */}
              <div className="space-y-2">
                <Label className="text-[var(--fg-muted)]">Описание (alt)</Label>
                <Textarea
                  value={editAlt}
                  onChange={(e) => setEditAlt(e.target.value)}
                  placeholder="Описание изображения для SEO и доступности..."
                  className="bg-transparent border-[var(--border)] min-h-[80px] resize-none"
                />
                <Button
                  size="sm"
                  variant="outline"
                  className="border-[var(--border)]"
                  onClick={handleUpdateAlt}
                >
                  Сохранить описание
                </Button>
              </div>

              {/* URL */}
              <div className="space-y-2">
                <Label className="text-[var(--fg-muted)]">URL</Label>
                <div className="flex gap-2">
                  <Input
                    value={selectedMedia.url}
                    readOnly
                    className="bg-[var(--bg-secondary)] border-[var(--border)] font-mono text-xs"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    className="border-[var(--border)] shrink-0"
                    onClick={() => copyToClipboard(selectedMedia.url, 'URL скопирован')}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="border-[var(--border)] shrink-0"
                    onClick={() => window.open(selectedMedia.url, '_blank')}
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Markdown */}
              <div className="space-y-2">
                <Label className="text-[var(--fg-muted)]">Markdown</Label>
                <div className="flex gap-2">
                  <Input
                    value={`![${selectedMedia.alt || 'image'}](${selectedMedia.url})`}
                    readOnly
                    className="bg-[var(--bg-secondary)] border-[var(--border)] font-mono text-xs"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    className="border-[var(--border)] shrink-0"
                    onClick={() => copyToClipboard(
                      `![${selectedMedia.alt || 'image'}](${selectedMedia.url})`,
                      'Markdown скопирован'
                    )}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel className="border-[var(--border)]">Закрыть</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setShowDetailsDialog(false)
                setShowDeleteDialog(true)
              }}
              className="bg-red-600 hover:bg-red-700"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Удалить
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="bg-[var(--bg)] border-[var(--border)]">
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить файл?</AlertDialogTitle>
            <AlertDialogDescription>
              Вы уверены, что хотите удалить <strong className="text-[var(--accent)]">{selectedMedia?.originalName}</strong>? 
              <br />
              <span className="text-yellow-500">Это действие нельзя отменить.</span>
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

      {/* Selected Media Quick Bar */}
      {selectedMedia && !showDetailsDialog && !showDeleteDialog && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50">
          <Card className="card-cyber px-4 py-2 flex items-center gap-4 shadow-xl">
            <div className="w-12 h-12 rounded-lg overflow-hidden bg-[var(--bg-secondary)] relative">
              {getFileType(selectedMedia.mimeType) === 'image' ? (
                <Image
                  src={selectedMedia.url}
                  alt={selectedMedia.alt || ''}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  {(() => {
                    const Icon = getFileIcon(selectedMedia.mimeType)
                    return <Icon className="h-6 w-6 text-[var(--fg-muted)]" />
                  })()}
                </div>
              )}
            </div>
            
            <div className="max-w-[200px]">
              <p className="text-sm font-medium truncate">{selectedMedia.originalName}</p>
              <p className="text-xs text-[var(--fg-muted)]">{formatSize(selectedMedia.size)}</p>
            </div>
            
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-[var(--fg-muted)] hover:text-[var(--fg)]"
                onClick={() => copyToClipboard(selectedMedia.url, 'URL скопирован')}
              >
                <Copy className="h-4 w-4 mr-1" />
                URL
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-[var(--fg-muted)] hover:text-[var(--fg)]"
                onClick={() => openDetails(selectedMedia)}
              >
                <Eye className="h-4 w-4 mr-1" />
                Детали
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-red-400 hover:text-red-500 hover:bg-red-500/10"
                onClick={() => setShowDeleteDialog(true)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => setSelectedMedia(null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
