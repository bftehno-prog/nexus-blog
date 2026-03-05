'use client'

import { useState, useCallback, useRef } from 'react'
import { Palette, Sparkles, ArrowLeft, Image as ImageIcon, Code2, Upload, X, Loader2, Camera, ArrowRight, Users } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import Link from 'next/link'
import { 
  extractColors, 
  generatePalette, 
  generateComplementaryPalette, 
  generatePaletteFromImage,
  type ExtractedColor 
} from '@/lib/colors'

interface ColorSwatchProps {
  color: ExtractedColor
  onClick?: () => void
}

function ColorSwatch({ color, onClick }: ColorSwatchProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback((format: 'hex' | 'rgb' | 'hsl') => {
    if (format === 'hex') {
      navigator.clipboard.writeText(color.hex)
    } else if (format === 'rgb') {
      navigator.clipboard.writeText(`rgb(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b})`)
    } else {
      navigator.clipboard.writeText(`hsl(${Math.round(color.hsl.h)}, ${Math.round(color.hsl.s)}%, ${Math.round(color.hsl.l)}%)`)
    }
    setCopied(true)
    toast.success('Скопировано!')
  }, [color])

  return (
    <div 
      className="group relative"
      onClick={() => handleCopy('hex')}
    >
      <div 
        className="w-full h-24 rounded-lg cursor-pointer transition-transform hover:scale-105"
        style={{ backgroundColor: color.hex }}
      />
      <div className="absolute inset-0 flex items-end justify-between p-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="text-[10px] font-mono text-white bg-black/50 px-1.5 rounded">
          {color.hex}
        </span>
        <span className="text-[10px] font-mono text-white/80">
          {color.count}x
        </span>
      </div>
      {copied && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-lg">
          <span className="text-white text-sm font-medium">Скопировано!</span>
        </div>
      )}
    </div>
  )
}

type Mode = 'code' | 'image'

export default function ServicesPage() {
  const [mode, setMode] = useState<Mode>('code')
  const [input, setInput] = useState('')
  const [palette, setPalette] = useState<ExtractedColor[]>([])
  const [complementary, setComplementary] = useState<ExtractedColor[]>([])
  const [loading, setLoading] = useState(false)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleGenerate = useCallback(async () => {
    if (mode === 'code') {
      if (!input.trim()) {
        toast.error('Введите код или CSS')
        return
      }

      setLoading(true)
      
      try {
        const extracted = extractColors(input)
        if (extracted.length === 0) {
          toast.error('Цвета не найдены в коде')
          setLoading(false)
          return
        }
        const mainPalette = generatePalette(extracted, 8, 15, 5)
        const compPalette = generateComplementaryPalette(mainPalette)
        
        setPalette(mainPalette)
        setComplementary(compPalette)
      } catch (error) {
        console.error('Error generating palette:', error)
        toast.error('Ошибка при генерации палитры')
      } finally {
        setLoading(false)
      }
    }
  }, [mode, input])

  const handleImageUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Пожалуйста, загрузите изображение')
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Размер файла не должен превышать 5MB')
      return
    }

    setLoading(true)
    
    try {
      // Create preview
      const reader = new FileReader()
      reader.onload = async (event) => {
        const dataUrl = event.target?.result as string
        setImagePreview(dataUrl)
        
        try {
          // Extract colors from image
          const colors = await generatePaletteFromImage(file, 8)
          
          if (colors.length === 0) {
            toast.error('Не удалось извлечь цвета из изображения')
            setLoading(false)
            return
          }
          
          const compPalette = generateComplementaryPalette(colors)
          
          setPalette(colors)
          setComplementary(compPalette)
          setLoading(false)
        } catch (error) {
          console.error('Error extracting colors:', error)
          toast.error('Ошибка при извлечении цветов')
          setLoading(false)
        }
      }
      reader.readAsDataURL(file)
    } catch (error) {
      console.error('Error processing image:', error)
      toast.error('Ошибка при обработке изображения')
      setLoading(false)
    }
  }, [])

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault()
    
    const file = e.dataTransfer.files[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Пожалуйста, загрузите изображение')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Размер файла не должен превышать 5MB')
      return
    }

    setLoading(true)
    
    try {
      const reader = new FileReader()
      reader.onload = async (event) => {
        const dataUrl = event.target?.result as string
        setImagePreview(dataUrl)
        
        try {
          const colors = await generatePaletteFromImage(file, 8)
          
          if (colors.length === 0) {
            toast.error('Не удалось извлечь цвета из изображения')
            setLoading(false)
            return
          }
          
          const compPalette = generateComplementaryPalette(colors)
          
          setPalette(colors)
          setComplementary(compPalette)
          setLoading(false)
        } catch (error) {
          console.error('Error extracting colors:', error)
          toast.error('Ошибка при извлечении цветов')
          setLoading(false)
        }
      }
      reader.readAsDataURL(file)
    } catch (error) {
      console.error('Error processing image:', error)
      toast.error('Ошибка при обработке изображения')
      setLoading(false)
    }
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
  }, [])

  const clearImage = useCallback(() => {
    setImagePreview(null)
    setPalette([])
    setComplementary([])
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }, [])

  return (
    <div className="min-h-screen bg-[var(--bg)] pt-20 pb-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="sm" className="text-[var(--fg-muted)]">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Назад
              </Button>
            </Link>
            <h1 className="font-display text-2xl font-bold flex items-center gap-2">
              <Palette className="h-6 w-6 text-[var(--accent)]" />
              Сервисы
            </h1>
          </div>
        </div>

        {/* Services Navigation */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <Link href="/services" className="block">
            <Card className="card-cyber cursor-pointer hover:border-[var(--accent)] transition-colors border-2 border-[var(--accent)]">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 rounded-lg bg-[var(--accent)]/10">
                  <Palette className="h-6 w-6 text-[var(--accent)]" />
                </div>
                <div className="flex-1">
                  <h3 className="font-display font-bold">Генератор палитр</h3>
                  <p className="text-xs text-[var(--fg-muted)]">Извлечение цветов из кода и изображений</p>
                </div>
                <Badge variant="outline" className="border-[var(--accent)] text-[var(--accent)]">
                  Активен
                </Badge>
              </CardContent>
            </Card>
          </Link>
          
          <Link href="/services/photo-editor" className="block">
            <Card className="card-cyber cursor-pointer hover:border-[var(--accent)] transition-colors">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 rounded-lg bg-[var(--accent)]/10">
                  <Camera className="h-6 w-6 text-[var(--accent)]" />
                </div>
                <div className="flex-1">
                  <h3 className="font-display font-bold flex items-center gap-2">
                    Фоторедактор
                    <Badge variant="outline" className="text-[10px] border-yellow-500 text-yellow-500">
                      PRO
                    </Badge>
                  </h3>
                  <p className="text-xs text-[var(--fg-muted)]">Редактирование, фильтры и Pro эффекты</p>
                </div>
                <ArrowRight className="h-4 w-4 text-[var(--fg-muted)]" />
              </CardContent>
            </Card>
          </Link>

          <Link href="/services/crm" className="block">
            <Card className="card-cyber cursor-pointer hover:border-[var(--accent)] transition-colors">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="p-3 rounded-lg bg-[var(--accent)]/10">
                  <Users className="h-6 w-6 text-[var(--accent)]" />
                </div>
                <div className="flex-1">
                  <h3 className="font-display font-bold flex items-center gap-2">
                    CRM для фотографа
                    <Badge variant="outline" className="text-[10px] border-yellow-500 text-yellow-500">
                      PRO
                    </Badge>
                  </h3>
                  <p className="text-xs text-[var(--fg-muted)]">Клиенты, съёмки, платежи</p>
                </div>
                <ArrowRight className="h-4 w-4 text-[var(--fg-muted)]" />
              </CardContent>
            </Card>
          </Link>
        </div>

        <div className="border-b border-[var(--border)] mb-6" />

        {/* Mode Tabs */}
        <div className="flex gap-2 mb-6">
          <Button
            variant={mode === 'code' ? 'default' : 'outline'}
            onClick={() => {
              setMode('code')
              setPalette([])
              setComplementary([])
            }}
            className={mode === 'code' ? 'btn-cyber' : 'border-[var(--border)]'}
          >
            <Code2 className="h-4 w-4 mr-2" />
            Из кода
          </Button>
          <Button
            variant={mode === 'image' ? 'default' : 'outline'}
            onClick={() => {
              setMode('image')
              setPalette([])
              setComplementary([])
            }}
            className={mode === 'image' ? 'btn-cyber' : 'border-[var(--border)]'}
          >
            <ImageIcon className="h-4 w-4 mr-2" />
            Из изображения
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Section */}
          <Card className="card-cyber">
            <div className="corner-deco tl" />
            <div className="corner-deco tr" />
            <div className="corner-deco bl" />
            <div className="corner-deco br" />
            
            <div className="p-4 border-b border-[var(--border)]">
              <h2 className="font-display font-bold flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[var(--accent)]" />
                Генератор палитр
              </h2>
              <p className="text-sm text-[var(--fg-muted)]">
                {mode === 'code' 
                  ? 'Вставьте код или CSS для автоматического извлечения цветов'
                  : 'Загрузите изображение для извлечения цветовой палитры'}
              </p>
            </div>
            
            <CardContent className="space-y-4">
              {mode === 'code' ? (
                <>
                  <Textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Вставьте CSS, JavaScript, JSON или HTML код..."
                    className="min-h-[300px] font-mono bg-transparent border-[var(--border)] resize-none"
                  />
                  
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setInput('')}
                      className="flex-1 border-[var(--border)]"
                    >
                      Очистить
                    </Button>
                    <Button
                      className="btn-cyber flex-1"
                      onClick={handleGenerate}
                      disabled={!input.trim() || loading}
                    >
                      {loading ? (
                        <span className="animate-pulse">Генерация...</span>
                      ) : (
                        <>
                          <Palette className="h-4 w-4 mr-2" />
                          Сгенерировать
                        </>
                      )}
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  {/* Image Upload Area */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                  
                  {imagePreview ? (
                    <div className="relative">
                      <img 
                        src={imagePreview} 
                        alt="Preview" 
                        className="w-full h-64 object-contain rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)]"
                      />
                      <Button
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2"
                        onClick={clearImage}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                      {loading && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
                          <div className="flex items-center gap-2 text-white">
                            <Loader2 className="h-6 w-6 animate-spin" />
                            <span>Извлечение цветов...</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div
                      className="border-2 border-dashed border-[var(--border)] rounded-lg p-12 text-center cursor-pointer hover:border-[var(--accent)] transition-colors"
                      onClick={() => fileInputRef.current?.click()}
                      onDrop={handleDrop}
                      onDragOver={handleDragOver}
                    >
                      <Upload className="h-12 w-12 mx-auto text-[var(--fg-muted)] mb-4" />
                      <p className="text-[var(--fg-muted)] mb-2">
                        Перетащите изображение сюда
                      </p>
                      <p className="text-xs text-[var(--fg-muted)]">
                        или кликните для выбора файла
                      </p>
                      <p className="text-xs text-[var(--fg-muted)] mt-2">
                        PNG, JPG, WebP (макс. 5MB)
                      </p>
                    </div>
                  )}
                  
                  {!imagePreview && (
                    <Button
                      className="btn-cyber w-full"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Выбрать изображение
                    </Button>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          {/* Results */}
          {(palette.length > 0 || complementary.length > 0) && (
            <Card className="card-cyber">
              <div className="corner-deco tl" />
              <div className="corner-deco tr" />
              <div className="corner-deco bl" />
              <div className="corner-deco br" />
              
              <CardContent className="space-y-6">
                {/* Main Palette */}
                {palette.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-display font-bold">
                        {mode === 'image' ? 'Доминирующие цвета' : 'Основная палитра'}
                      </h3>
                      <Badge variant="outline" className="border-[var(--border)]">
                        {palette.length} цветов
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {palette.map((color, index) => (
                        <ColorSwatch key={`${color.hex}-${index}`} color={color} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Complementary Palette */}
                {complementary.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-4 mt-6 pt-6 border-t border-[var(--border)]">
                      <h3 className="font-display font-bold">Комплементарные цвета</h3>
                      <Badge variant="outline" className="border-[var(--border)]">
                        Рекомендуется
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {complementary.map((color, index) => (
                        <ColorSwatch key={`comp-${color.hex}-${index}`} color={color} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Color Details */}
                {palette.length > 0 && (
                  <div className="mt-6 pt-6 border-t border-[var(--border)]">
                    <h3 className="font-display font-bold mb-4">Детали цветов</h3>
                    <div className="space-y-2 max-h-80 overflow-y-auto">
                      {palette.map((color, index) => (
                        <div 
                          key={`detail-${color.hex}-${index}`}
                          className="flex items-center justify-between p-3 rounded-lg hover:bg-[var(--bg-secondary)] transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div 
                              className="w-8 h-8 rounded"
                              style={{ backgroundColor: color.hex }}
                            />
                            <div>
                              <p className="font-mono text-sm">{color.hex}</p>
                              <p className="text-xs text-[var(--fg-muted)]">
                                rgb({color.rgb.r}, {color.rgb.g}, {color.rgb.b})
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => navigator.clipboard.writeText(color.hex)}
                              className="h-8 px-2"
                            >
                              HEX
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => navigator.clipboard.writeText(`rgb(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b})`)}
                              className="h-8 px-2"
                            >
                              RGB
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => navigator.clipboard.writeText(`hsl(${Math.round(color.hsl.h)}, ${Math.round(color.hsl.s)}%, ${Math.round(color.hsl.l)}%)`)}
                              className="h-8 px-2"
                            >
                              HSL
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Empty State */}
          {mode === 'code' && palette.length === 0 && input.trim() && !loading && (
            <Card className="card-cyber">
              <CardContent className="py-12 text-center">
                <Palette className="h-12 w-12 mx-auto text-[var(--fg-muted)] opacity-50 mb-4" />
                <p className="text-[var(--fg-muted)]">
                  Цвета не найдены. Попробуйте добавить CSS-код.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Info Section */}
          <Card className="card-cyber">
            <div className="corner-deco tl" />
            <div className="corner-deco tr" />
            <CardContent className="space-y-4">
              <h3 className="font-display font-bold">
                {mode === 'code' ? 'Поддерживаемые форматы' : 'Как это работает'}
              </h3>
              {mode === 'code' ? (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm">
                    <Badge variant="outline" className="border-[var(--border)]">#HEX</Badge>
                    <Badge variant="outline" className="border-[var(--border)]">rgb()</Badge>
                    <Badge variant="outline" className="border-[var(--border)]">rgba()</Badge>
                    <Badge variant="outline" className="border-[var(--border)]">hsl()</Badge>
                    <Badge variant="outline" className="border-[var(--border)]">hsla()</Badge>
                    <Badge variant="outline" className="border-[var(--border)]">CSS имена</Badge>
                  </div>
                  <p className="text-xs text-[var(--fg-muted)]">
                    Нажмите на цвет, чтобы скопировать его HEX-код в буфер обмена
                  </p>
                </>
              ) : (
                <div className="text-sm text-[var(--fg-muted)] space-y-2">
                  <p>
                    Загрузите любое изображение, и алгоритм автоматически определит 
                    доминирующие цвета.
                  </p>
                  <p>
                    Поддерживаются форматы: PNG, JPG, WebP, GIF
                  </p>
                  <p className="text-xs">
                    Цвета сортируются по частоте использования и фильтруются 
                    для исключения похожих оттенков.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
