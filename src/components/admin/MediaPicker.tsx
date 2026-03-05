'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Image from 'next/image'
import { 
  Upload, 
  X, 
  Loader2, 
  Search,
  Check
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'

interface MediaItem {
  id: string
  filename: string
  originalName: string
  mimeType: string
  size: number
  url: string
  alt: string | null
  createdAt: string
}

interface MediaPickerProps {
  open: boolean
  onClose: () => void
  onSelect: (url: string, alt?: string) => void
}

export function MediaPicker({ open, onClose, onSelect }: MediaPickerProps) {
  const [media, setMedia] = useState<MediaItem[]>([])
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null)
  const [search, setSearch] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const fetchMedia = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/media?type=image&perPage=50')
      const data = await res.json()
      
      if (data.success) {
        setMedia(data.data.media)
      }
    } catch (error) {
      console.error('Error fetching media:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (open) {
      fetchMedia()
      setSelectedMedia(null)
      setSearch('')
    }
  }, [open, fetchMedia])

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setUploading(true)
    
    try {
      for (const file of Array.from(files)) {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('uploaderId', 'admin@nexus.local')

        const res = await fetch('/api/media', {
          method: 'POST',
          body: formData
        })

        const data = await res.json()
        
        if (!data.success) {
          toast.error(`Ошибка загрузки ${file.name}: ${data.error}`)
        }
      }

      toast.success('Изображения загружены!')
      fetchMedia()
    } catch (error) {
      console.error('Error uploading:', error)
      toast.error('Ошибка загрузки')
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleSelect = () => {
    if (selectedMedia) {
      onSelect(selectedMedia.url, selectedMedia.alt || selectedMedia.originalName)
      onClose()
    }
  }

  const filteredMedia = media.filter(item => 
    item.originalName.toLowerCase().includes(search.toLowerCase()) ||
    (item.alt && item.alt.toLowerCase().includes(search.toLowerCase()))
  )

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-4xl max-h-[90vh] mx-4 bg-[var(--bg)] border border-[var(--border)] rounded-lg shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
          <h2 className="font-display text-lg font-bold">Выбор изображения</h2>
          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск..."
                className="pl-9 w-40 bg-transparent border-[var(--border)]"
              />
            </div>
            
            {/* Upload */}
            <label className="cursor-pointer">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleUpload}
                disabled={uploading}
              />
              <Button
                variant="outline"
                size="sm"
                className="border-[var(--border)]"
                asChild
                disabled={uploading}
              >
                <span>
                  {uploading ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4 mr-2" />
                  )}
                  Загрузить
                </span>
              </Button>
            </label>
            
            {/* Close */}
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-8 w-8 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        {/* Content */}
        <div className="flex-1 overflow-auto p-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-[var(--accent)]" />
            </div>
          ) : filteredMedia.length === 0 ? (
            <div className="text-center py-12">
              <Upload className="h-12 w-12 mx-auto text-[var(--fg-muted)] opacity-50 mb-4" />
              <p className="text-[var(--fg-muted)]">
                {search ? 'Изображения не найдены' : 'Нет изображений. Загрузите первое!'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
              {filteredMedia.map((item) => (
                <Card 
                  key={item.id} 
                  className={`cursor-pointer overflow-hidden group ${
                    selectedMedia?.id === item.id 
                      ? 'ring-2 ring-[var(--accent)]' 
                      : 'hover:ring-1 hover:ring-[var(--border)]'
                  }`}
                  onClick={() => setSelectedMedia(item)}
                >
                  <div className="aspect-square relative bg-[var(--bg-secondary)]">
                    <Image
                      src={item.url}
                      alt={item.alt || item.originalName}
                      fill
                      className="object-cover"
                      loading="lazy"
                    />
                    {selectedMedia?.id === item.id && (
                      <div className="absolute inset-0 bg-[var(--accent)]/20 flex items-center justify-center">
                        <Check className="h-6 w-6 text-[var(--accent)]" />
                      </div>
                    )}
                  </div>
                  <CardContent className="p-1.5">
                    <p className="text-xs text-[var(--fg-muted)] truncate">
                      {item.originalName}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
        
        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-[var(--border)]">
          <p className="text-sm text-[var(--fg-muted)]">
            {selectedMedia 
              ? `Выбрано: ${selectedMedia.originalName}`
              : 'Выберите изображение'}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={onClose}
              className="border-[var(--border)]"
            >
              Отмена
            </Button>
            <Button
              className="btn-cyber"
              disabled={!selectedMedia}
              onClick={handleSelect}
            >
              Выбрать
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
