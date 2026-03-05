'use client'

import { useState, useRef, useCallback } from 'react'
import {
  FileText,
  ArrowLeft,
  Upload,
  Download,
  Loader2,
  Merge,
  Scissors,
  FileImage,
  FileDown,
  Trash2,
  Plus,
  X,
  FileSpreadsheet,
  File as FileIcon,
  Image as ImageIcon
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import Link from 'next/link'

type Tool = 'merge' | 'split' | 'compress' | 'office-to-pdf' | 'pdf-to-jpg' | 'jpg-to-pdf'

interface FileInfo {
  file: File
  id: string
  preview?: string
}

const tools: { id: Tool; name: string; icon: React.ElementType; description: string }[] = [
  { id: 'merge', name: 'Объединить PDF', icon: Merge, description: 'Объединить несколько PDF в один файл' },
  { id: 'split', name: 'Разделить PDF', icon: Scissors, description: 'Разделить PDF на отдельные страницы' },
  { id: 'compress', name: 'Сжать PDF', icon: FileDown, description: 'Уменьшить размер PDF файла' },
  { id: 'office-to-pdf', name: 'Office в PDF', icon: FileSpreadsheet, description: 'Конвертировать DOC, XLS, PPT в PDF' },
  { id: 'pdf-to-jpg', name: 'PDF в JPG', icon: FileImage, description: 'Конвертировать страницы PDF в изображения' },
  { id: 'jpg-to-pdf', name: 'JPG в PDF', icon: ImageIcon, description: 'Создать PDF из изображений' },
]

const acceptedFormats: Record<Tool, string> = {
  'merge': '.pdf',
  'split': '.pdf',
  'compress': '.pdf',
  'office-to-pdf': '.doc,.docx,.xls,.xlsx,.ppt,.pptx,.odt,.ods,.odp',
  'pdf-to-jpg': '.pdf',
  'jpg-to-pdf': '.jpg,.jpeg,.png,.webp,.gif,.bmp',
}

export default function PDFToolsPage() {
  const [activeTool, setActiveTool] = useState<Tool>('merge')
  const [files, setFiles] = useState<FileInfo[]>([])
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ url: string; name: string; size?: number } | null>(null)
  const [splitPages, setSplitPages] = useState<string>('1')
  const [jpgQuality, setJpgQuality] = useState<number>(85)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || [])
    if (selectedFiles.length === 0) return

    const newFiles: FileInfo[] = selectedFiles.map(file => ({
      file,
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined
    }))

    setFiles(prev => [...prev, ...newFiles])
    setResult(null)
    
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const droppedFiles = Array.from(e.dataTransfer.files)
    
    const newFiles: FileInfo[] = droppedFiles.map(file => ({
      file,
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined
    }))

    setFiles(prev => [...prev, ...newFiles])
    setResult(null)
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
  }, [])

  const removeFile = useCallback((id: string) => {
    setFiles(prev => {
      const file = prev.find(f => f.id === id)
      if (file?.preview) {
        URL.revokeObjectURL(file.preview)
      }
      return prev.filter(f => f.id !== id)
    })
  }, [])

  const clearFiles = useCallback(() => {
    files.forEach(f => {
      if (f.preview) URL.revokeObjectURL(f.preview)
    })
    setFiles([])
    setResult(null)
  }, [files])

  const moveFile = useCallback((id: string, direction: 'up' | 'down') => {
    setFiles(prev => {
      const index = prev.findIndex(f => f.id === id)
      if (index === -1) return prev
      
      const newIndex = direction === 'up' ? index - 1 : index + 1
      if (newIndex < 0 || newIndex >= prev.length) return prev
      
      const newFiles = [...prev]
      ;[newFiles[index], newFiles[newIndex]] = [newFiles[newIndex], newFiles[index]]
      return newFiles
    })
  }, [])

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  const handleProcess = async () => {
    if (files.length === 0) {
      toast.error('Выберите файлы для обработки')
      return
    }

    setLoading(true)
    setResult(null)

    try {
      const formData = new FormData()
      
      files.forEach((f, index) => {
        formData.append('files', f.file)
      })

      formData.append('tool', activeTool)
      
      if (activeTool === 'split') {
        formData.append('pages', splitPages)
      }
      
      if (activeTool === 'pdf-to-jpg' || activeTool === 'jpg-to-pdf') {
        formData.append('quality', jpgQuality.toString())
      }

      const response = await fetch('/api/pdf/process', {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Ошибка обработки')
      }

      // For operations that return a single file
      const contentType = response.headers.get('content-type') || ''
      
      if (contentType.includes('application/json')) {
        // Multiple files response (like split PDF)
        const data = await response.json()
        if (data.files && Array.isArray(data.files)) {
          // Download all files
          for (const file of data.files) {
            const link = document.createElement('a')
            link.href = `data:application/pdf;base64,${file.data}`
            link.download = file.name
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
          }
          toast.success(`Создано ${data.files.length} файлов!`)
        }
      } else {
        // Single file response
        const blob = await response.blob()
        const url = URL.createObjectURL(blob)
        const contentDisposition = response.headers.get('content-disposition')
        const filename = contentDisposition
          ? contentDisposition.split('filename=')[1]?.replace(/"/g, '')
          : `result_${activeTool}.pdf`
        
        setResult({
          url,
          name: filename,
          size: blob.size
        })
        toast.success('Файл успешно обработан!')
      }
    } catch (error) {
      console.error('Processing error:', error)
      toast.error(error instanceof Error ? error.message : 'Ошибка при обработке файла')
    } finally {
      setLoading(false)
    }
  }

  const downloadResult = () => {
    if (!result) return
    
    const link = document.createElement('a')
    link.href = result.url
    link.download = result.name
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleToolChange = (tool: Tool) => {
    setActiveTool(tool)
    clearFiles()
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] pt-20 pb-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href="/services">
              <Button variant="ghost" size="sm" className="text-[var(--fg-muted)]">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Назад
              </Button>
            </Link>
            <h1 className="font-display text-2xl font-bold flex items-center gap-2">
              <FileText className="h-6 w-6 text-red-400" />
              PDF Инструменты
            </h1>
          </div>
          <Badge className="bg-red-500/20 text-red-400 border border-red-500/30">
            Бесплатно
          </Badge>
        </div>

        {/* Tools Selection */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 mb-8">
          {tools.map((tool) => (
            <button
              key={tool.id}
              onClick={() => handleToolChange(tool.id)}
              className={`p-4 rounded-lg border transition-all text-center ${
                activeTool === tool.id
                  ? 'border-red-500 bg-red-500/10'
                  : 'border-[var(--border)] hover:border-red-500/50 bg-[var(--card)]'
              }`}
            >
              <tool.icon className={`h-6 w-6 mx-auto mb-2 ${activeTool === tool.id ? 'text-red-400' : 'text-[var(--fg-muted)]'}`} />
              <span className={`text-xs font-medium ${activeTool === tool.id ? 'text-red-400' : ''}`}>
                {tool.name}
              </span>
            </button>
          ))}
        </div>

        {/* Tool Description */}
        <Card className="card-cyber border-red-500/30 mb-6">
          <CardContent className="p-4">
            <p className="text-[var(--fg-muted)] text-center">
              {tools.find(t => t.id === activeTool)?.description}
            </p>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upload Section */}
          <Card className="card-cyber border-red-500/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-bold">Файлы</h3>
                {files.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearFiles}
                    className="text-red-400"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Очистить
                  </Button>
                )}
              </div>

              {/* Drop Zone */}
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                  files.length > 0 ? 'border-[var(--border)]' : 'border-red-500/50 hover:border-red-500'
                }`}
                onClick={() => fileInputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={acceptedFormats[activeTool]}
                  multiple={activeTool !== 'compress' && activeTool !== 'split'}
                  className="hidden"
                  onChange={handleFileSelect}
                />
                
                <Upload className="h-12 w-12 mx-auto text-[var(--fg-muted)] mb-4" />
                <p className="text-[var(--fg-muted)] mb-2">
                  Перетащите файлы сюда или кликните для выбора
                </p>
                <p className="text-xs text-[var(--fg-muted)]">
                  {activeTool === 'office-to-pdf' && 'DOC, DOCX, XLS, XLSX, PPT, PPTX, ODT, ODS, ODP'}
                  {activeTool === 'jpg-to-pdf' && 'JPG, JPEG, PNG, WebP, GIF, BMP'}
                  {(activeTool === 'merge' || activeTool === 'split' || activeTool === 'compress' || activeTool === 'pdf-to-jpg') && 'PDF файлы'}
                </p>
              </div>

              {/* File List */}
              {files.length > 0 && (
                <div className="mt-4 space-y-2 max-h-64 overflow-y-auto">
                  {files.map((f, index) => (
                    <div
                      key={f.id}
                      className="flex items-center gap-3 p-3 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)]"
                    >
                      {f.preview ? (
                        <img src={f.preview} alt="" className="w-10 h-10 object-cover rounded" />
                      ) : (
                        <div className="w-10 h-10 rounded bg-red-500/10 flex items-center justify-center">
                          <FileIcon className="h-5 w-5 text-red-400" />
                        </div>
                      )}
                      
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{f.file.name}</p>
                        <p className="text-xs text-[var(--fg-muted)]">{formatFileSize(f.file.size)}</p>
                      </div>

                      {/* Reorder buttons for merge/jpg-to-pdf */}
                      {(activeTool === 'merge' || activeTool === 'jpg-to-pdf') && (
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0"
                            onClick={(e) => { e.stopPropagation(); moveFile(f.id, 'up'); }}
                            disabled={index === 0}
                          >
                            ↑
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0"
                            onClick={(e) => { e.stopPropagation(); moveFile(f.id, 'down'); }}
                            disabled={index === files.length - 1}
                          >
                            ↓
                          </Button>
                        </div>
                      )}

                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-red-400"
                        onClick={(e) => { e.stopPropagation(); removeFile(f.id); }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {/* Add more files button */}
              {files.length > 0 && (activeTool === 'merge' || activeTool === 'jpg-to-pdf') && (
                <Button
                  variant="outline"
                  className="w-full mt-4 border-dashed border-[var(--border)]"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Добавить файлы
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Options & Process */}
          <div className="space-y-6">
            {/* Tool-specific options */}
            <Card className="card-cyber border-red-500/30">
              <CardContent className="p-6">
                <h3 className="font-display font-bold mb-4">Настройки</h3>

                {activeTool === 'split' && (
                  <div>
                    <Label>Страницы для разделения</Label>
                    <Input
                      value={splitPages}
                      onChange={(e) => setSplitPages(e.target.value)}
                      placeholder="Например: 1-3, 5, 7-10 или 'all'"
                      className="mt-2"
                    />
                    <p className="text-xs text-[var(--fg-muted)] mt-2">
                      Укажите страницы через запятую или диапазон (1-5). "all" - разделить все страницы.
                    </p>
                  </div>
                )}

                {(activeTool === 'pdf-to-jpg' || activeTool === 'jpg-to-pdf') && (
                  <div>
                    <Label>Качество: {jpgQuality}%</Label>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={jpgQuality}
                      onChange={(e) => setJpgQuality(Number(e.target.value))}
                      className="w-full mt-2"
                    />
                    <div className="flex justify-between text-xs text-[var(--fg-muted)] mt-1">
                      <span>Меньше размер</span>
                      <span>Лучше качество</span>
                    </div>
                  </div>
                )}

                {activeTool === 'compress' && (
                  <div className="text-sm text-[var(--fg-muted)]">
                    <p>Оптимизация PDF для уменьшения размера файла.</p>
                    <p className="mt-2">Качество изображений будет оптимизировано.</p>
                  </div>
                )}

                {activeTool === 'merge' && (
                  <div className="text-sm text-[var(--fg-muted)]">
                    <p>Добавьте несколько PDF файлов и расположите их в нужном порядке.</p>
                    <p className="mt-2">Они будут объединены в один файл.</p>
                  </div>
                )}

                {activeTool === 'office-to-pdf' && (
                  <div className="text-sm text-[var(--fg-muted)]">
                    <p>Поддерживаемые форматы:</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <Badge variant="outline">DOC</Badge>
                      <Badge variant="outline">DOCX</Badge>
                      <Badge variant="outline">XLS</Badge>
                      <Badge variant="outline">XLSX</Badge>
                      <Badge variant="outline">PPT</Badge>
                      <Badge variant="outline">PPTX</Badge>
                      <Badge variant="outline">ODT</Badge>
                    </div>
                  </div>
                )}

                {!['split', 'pdf-to-jpg', 'jpg-to-pdf', 'compress', 'merge', 'office-to-pdf'].includes(activeTool) && (
                  <p className="text-sm text-[var(--fg-muted)]">
                    Загрузите файлы для обработки.
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Process Button */}
            <Button
              onClick={handleProcess}
              disabled={loading || files.length === 0}
              className="w-full bg-red-500 hover:bg-red-600 text-black py-6"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  Обработка...
                </>
              ) : (
                <>
                  <FileText className="h-5 w-5 mr-2" />
                  Обработать
                </>
              )}
            </Button>

            {/* Result */}
            {result && (
              <Card className="card-cyber border-green-500/30 bg-green-500/5">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-display font-bold text-green-400">Готово!</h3>
                      <p className="text-sm text-[var(--fg-muted)]">
                        {result.name}
                        {result.size && ` • ${formatFileSize(result.size)}`}
                      </p>
                    </div>
                    <Button
                      onClick={downloadResult}
                      className="bg-green-500 hover:bg-green-600 text-black"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Скачать
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Info Section */}
        <Card className="card-cyber mt-8">
          <CardContent className="p-6">
            <h3 className="font-display font-bold mb-4">ℹ️ Информация</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
                <p className="font-medium text-red-400 mb-1">Безопасно</p>
                <p className="text-[var(--fg-muted)]">Файлы обрабатываются локально и не сохраняются на сервере</p>
              </div>
              <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
                <p className="font-medium text-red-400 mb-1">Без ограничений</p>
                <p className="text-[var(--fg-muted)]">Нет ограничений на размер или количество файлов</p>
              </div>
              <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
                <p className="font-medium text-red-400 mb-1">Быстро</p>
                <p className="text-[var(--fg-muted)]">Обработка происходит мгновенно</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
