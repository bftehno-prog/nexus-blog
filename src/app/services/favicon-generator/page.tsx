'use client'

import { useState, useRef, useCallback } from 'react'
import {
  ArrowLeft,
  Download,
  Upload,
  Type,
  Palette,
  Image as ImageIcon,
  CheckCircle,
  Eye,
  Package,
  Loader2,
  RefreshCw,
  ZoomIn,
  Monitor,
  Smartphone,
  Globe
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import Link from 'next/link'

const presetColors = [
  { name: 'Киберпанк', bg: '#0a0a0a', text: '#00ff41' },
  { name: 'Океан', bg: '#0ea5e9', text: '#ffffff' },
  { name: 'Закат', bg: '#f97316', text: '#ffffff' },
  { name: 'Лаванда', bg: '#8b5cf6', text: '#ffffff' },
  { name: 'Розовый', bg: '#ec4899', text: '#ffffff' },
  { name: 'Изумруд', bg: '#10b981', text: '#ffffff' },
  { name: 'Красный', bg: '#ef4444', text: '#ffffff' },
  { name: 'Тёмный', bg: '#1f2937', text: '#f3f4f6' },
]

const faviconSizes = [
  { size: 16, label: '16x16', desc: 'Browser tab', icon: Monitor },
  { size: 32, label: '32x32', desc: 'Browser tab HD', icon: Monitor },
  { size: 48, label: '48x48', desc: 'Windows taskbar', icon: Monitor },
  { size: 64, label: '64x64', desc: 'Windows site icon', icon: Monitor },
  { size: 180, label: '180x180', desc: 'Apple Touch', icon: Smartphone },
  { size: 192, label: '192x192', desc: 'Android Chrome', icon: Smartphone },
  { size: 512, label: '512x512', desc: 'PWA Splash', icon: Globe },
]

export default function FaviconGeneratorPage() {
  const [mode, setMode] = useState<'upload' | 'text'>('text')
  const [uploadedImage, setUploadedImage] = useState<string | null>(null)
  const [text, setText] = useState('A')
  const [bgColor, setBgColor] = useState('#0ea5e9')
  const [textColor, setTextColor] = useState('#ffffff')
  const [fontSize, setFontSize] = useState(70)
  const [fontFamily, setFontFamily] = useState('Arial')
  const [borderRadius, setBorderRadius] = useState(20)
  const [generatedSizes, setGeneratedSizes] = useState<{[key: number]: string}>({})
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)
  
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Загрузите изображение')
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      setUploadedImage(event.target?.result as string)
      setMode('upload')
    }
    reader.readAsDataURL(file)
  }, [])

  const generateFavicons = useCallback(async () => {
    setGenerating(true)
    
    try {
      const results: {[key: number]: string} = {}
      
      for (const { size } of faviconSizes) {
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')
        
        if (!ctx) continue

        // Draw background with border radius
        ctx.fillStyle = bgColor
        const radius = (borderRadius / 100) * (size / 2)
        
        ctx.beginPath()
        ctx.moveTo(radius, 0)
        ctx.lineTo(size - radius, 0)
        ctx.quadraticCurveTo(size, 0, size, radius)
        ctx.lineTo(size, size - radius)
        ctx.quadraticCurveTo(size, size, size - radius, size)
        ctx.lineTo(radius, size)
        ctx.quadraticCurveTo(0, size, 0, size - radius)
        ctx.lineTo(0, radius)
        ctx.quadraticCurveTo(0, 0, radius, 0)
        ctx.closePath()
        ctx.fill()

        if (mode === 'upload' && uploadedImage) {
          // Draw uploaded image
          const img = new window.Image()
          img.src = uploadedImage
          
          await new Promise<void>((resolve) => {
            img.onload = () => {
              ctx.drawImage(img, 0, 0, size, size)
              resolve()
            }
            img.onerror = () => resolve()
          })
        } else {
          // Draw text
          const scaledFontSize = (fontSize / 100) * size
          ctx.font = `bold ${scaledFontSize}px ${fontFamily}`
          ctx.fillStyle = textColor
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(text, size / 2, size / 2 + scaledFontSize * 0.05)
        }

        results[size] = canvas.toDataURL('image/png')
      }

      setGeneratedSizes(results)
      toast.success('Favicon сгенерированы!')
    } catch (error) {
      console.error(error)
      toast.error('Ошибка генерации')
    } finally {
      setGenerating(false)
    }
  }, [mode, uploadedImage, text, bgColor, textColor, fontSize, fontFamily, borderRadius])

  const downloadSingle = (size: number) => {
    const dataUrl = generatedSizes[size]
    if (!dataUrl) return

    const link = document.createElement('a')
    link.href = dataUrl
    link.download = `favicon-${size}x${size}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const downloadAll = async () => {
    if (Object.keys(generatedSizes).length === 0) return

    // Download each file
    for (const [size, dataUrl] of Object.entries(generatedSizes)) {
      const link = document.createElement('a')
      link.href = dataUrl
      link.download = `favicon-${size}x${size}.png`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      await new Promise(r => setTimeout(r, 100))
    }
    
    toast.success('Все файлы скачаны!')
  }

  const downloadICO = async () => {
    // Generate ICO format (16x16 and 32x32)
    const sizes = [16, 32]
    const images: { data: Uint8Array; size: number }[] = []

    for (const size of sizes) {
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const ctx = canvas.getContext('2d')
      
      if (!ctx) continue

      // Draw background
      ctx.fillStyle = bgColor
      const radius = (borderRadius / 100) * (size / 2)
      
      ctx.beginPath()
      ctx.moveTo(radius, 0)
      ctx.lineTo(size - radius, 0)
      ctx.quadraticCurveTo(size, 0, size, radius)
      ctx.lineTo(size, size - radius)
      ctx.quadraticCurveTo(size, size, size - radius, size)
      ctx.lineTo(radius, size)
      ctx.quadraticCurveTo(0, size, 0, size - radius)
      ctx.lineTo(0, radius)
      ctx.quadraticCurveTo(0, 0, radius, 0)
      ctx.closePath()
      ctx.fill()

      if (mode === 'upload' && uploadedImage) {
        const img = new window.Image()
        img.src = uploadedImage
        await new Promise<void>((resolve) => {
          img.onload = () => {
            ctx.drawImage(img, 0, 0, size, size)
            resolve()
          }
          img.onerror = () => resolve()
        })
      } else {
        const scaledFontSize = (fontSize / 100) * size
        ctx.font = `bold ${scaledFontSize}px ${fontFamily}`
        ctx.fillStyle = textColor
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(text, size / 2, size / 2 + scaledFontSize * 0.05)
      }

      const dataUrl = canvas.toDataURL('image/png')
      const base64 = dataUrl.split(',')[1]
      const binary = atob(base64)
      const data = new Uint8Array(binary.length)
      for (let i = 0; i < binary.length; i++) {
        data[i] = binary.charCodeAt(i)
      }
      images.push({ data, size })
    }

    // Create ICO file
    // ICO header
    const header = new ArrayBuffer(6 + images.length * 16)
    const view = new DataView(header)
    
    // Reserved
    view.setUint16(0, 0, true)
    // Type (1 = ICO)
    view.setUint16(2, 1, true)
    // Number of images
    view.setUint16(4, images.length, true)

    let dataOffset = 6 + images.length * 16
    const allData: Uint8Array[] = []

    images.forEach((img, i) => {
      const offset = 6 + i * 16
      view.setUint8(offset, img.size) // Width
      view.setUint8(offset + 1, img.size) // Height
      view.setUint8(offset + 2, 0) // Color palette
      view.setUint8(offset + 3, 0) // Reserved
      view.setUint16(offset + 4, 1, true) // Color planes
      view.setUint16(offset + 6, 32, true) // Bits per pixel
      view.setUint32(offset + 8, img.data.length, true) // Size
      view.setUint32(offset + 12, dataOffset, true) // Offset
      
      dataOffset += img.data.length
      allData.push(img.data)
    })

    // Combine header and data
    const totalSize = header.byteLength + allData.reduce((sum, d) => sum + d.length, 0)
    const icoData = new Uint8Array(totalSize)
    icoData.set(new Uint8Array(header), 0)
    
    let offset = header.byteLength
    allData.forEach(data => {
      icoData.set(data, offset)
      offset += data.length
    })

    // Download
    const blob = new Blob([icoData], { type: 'image/x-icon' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'favicon.ico'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    
    toast.success('favicon.ico скачан!')
  }

  const applyPreset = (preset: typeof presetColors[0]) => {
    setBgColor(preset.bg)
    setTextColor(preset.text)
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] pt-20 pb-8">
      <div className="container mx-auto px-4 max-w-7xl">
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
              <Globe className="h-6 w-6 text-cyan-400" />
              Генератор Favicon
            </h1>
          </div>
          <Badge className="bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
            Бесплатно
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Settings */}
          <div className="lg:col-span-2 space-y-6">
            {/* Mode Selection */}
            <Card className="card-cyber border-cyan-500/30">
              <CardContent className="p-6">
                <Label className="mb-3 block">Источник</Label>
                <Tabs value={mode} onValueChange={(v) => setMode(v as 'upload' | 'text')}>
                  <TabsList className="grid grid-cols-2 w-full max-w-md">
                    <TabsTrigger value="text">
                      <Type className="h-4 w-4 mr-2" />
                      Текст
                    </TabsTrigger>
                    <TabsTrigger value="upload">
                      <Upload className="h-4 w-4 mr-2" />
                      Изображение
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="text" className="mt-4 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Текст favicon</Label>
                        <Input
                          value={text}
                          onChange={(e) => setText(e.target.value.slice(0, 3))}
                          placeholder="A"
                          maxLength={3}
                          className="mt-1.5"
                        />
                        <p className="text-xs text-[var(--fg-muted)] mt-1">
                          1-3 символа для лучшего отображения
                        </p>
                      </div>
                      <div>
                        <Label>Шрифт</Label>
                        <select
                          value={fontFamily}
                          onChange={(e) => setFontFamily(e.target.value)}
                          className="mt-1.5 w-full h-10 px-3 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)]"
                        >
                          <option value="Arial">Arial</option>
                          <option value="Georgia">Georgia</option>
                          <option value="Times New Roman">Times New Roman</option>
                          <option value="Verdana">Verdana</option>
                          <option value="Courier New">Courier New</option>
                          <option value="Impact">Impact</option>
                        </select>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="upload" className="mt-4">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      accept="image/*"
                      className="hidden"
                    />
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-[var(--border)] rounded-lg p-8 text-center cursor-pointer hover:border-cyan-500/50 transition-colors"
                    >
                      {uploadedImage ? (
                        <div className="space-y-3">
                          <img
                            src={uploadedImage}
                            alt="Uploaded"
                            className="w-32 h-32 mx-auto rounded-lg object-cover"
                          />
                          <p className="text-sm text-[var(--fg-muted)]">
                            Нажмите для замены
                          </p>
                        </div>
                      ) : (
                        <>
                          <Upload className="h-12 w-12 mx-auto text-[var(--fg-muted)] mb-4" />
                          <p className="font-medium">Загрузите изображение</p>
                          <p className="text-sm text-[var(--fg-muted)] mt-1">
                            PNG, JPG, SVG до 5MB
                          </p>
                        </>
                      )}
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* Colors */}
            <Card className="card-cyber border-cyan-500/30">
              <CardContent className="p-6">
                <Label className="mb-3 block">
                  <Palette className="h-4 w-4 inline mr-2" />
                  Цвета
                </Label>
                
                {/* Presets */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {presetColors.map((preset) => (
                    <button
                      key={preset.name}
                      onClick={() => applyPreset(preset)}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--border)] hover:border-cyan-500/50 transition-colors text-sm"
                      style={{
                        background: `linear-gradient(135deg, ${preset.bg} 50%, ${preset.text} 50%)`
                      }}
                    >
                      <span className="mix-blend-difference text-white font-medium drop-shadow-lg">
                        {preset.name}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm">Цвет фона</Label>
                    <div className="flex gap-2 mt-1.5">
                      <Input
                        type="color"
                        value={bgColor}
                        onChange={(e) => setBgColor(e.target.value)}
                        className="w-12 h-10 p-1 cursor-pointer"
                      />
                      <Input
                        value={bgColor}
                        onChange={(e) => setBgColor(e.target.value)}
                        placeholder="#0ea5e9"
                        className="flex-1"
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm">Цвет текста</Label>
                    <div className="flex gap-2 mt-1.5">
                      <Input
                        type="color"
                        value={textColor}
                        onChange={(e) => setTextColor(e.target.value)}
                        className="w-12 h-10 p-1 cursor-pointer"
                      />
                      <Input
                        value={textColor}
                        onChange={(e) => setTextColor(e.target.value)}
                        placeholder="#ffffff"
                        className="flex-1"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Shape Settings */}
            <Card className="card-cyber border-cyan-500/30">
              <CardContent className="p-6">
                <Label className="mb-3 block">Настройки формы</Label>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm">Скругление углов</span>
                      <span className="text-sm text-cyan-400">{borderRadius}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="50"
                      value={borderRadius}
                      onChange={(e) => setBorderRadius(parseInt(e.target.value))}
                      className="w-full accent-cyan-500"
                    />
                    <div className="flex justify-between text-xs text-[var(--fg-muted)]">
                      <span>Квадрат</span>
                      <span>Круг</span>
                    </div>
                  </div>

                  {mode === 'text' && (
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm">Размер текста</span>
                        <span className="text-sm text-cyan-400">{fontSize}%</span>
                      </div>
                      <input
                        type="range"
                        min="30"
                        max="90"
                        value={fontSize}
                        onChange={(e) => setFontSize(parseInt(e.target.value))}
                        className="w-full accent-cyan-500"
                      />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Generate Button */}
            <Button
              onClick={generateFavicons}
              disabled={generating || (mode === 'text' && !text) || (mode === 'upload' && !uploadedImage)}
              className="w-full bg-cyan-500 hover:bg-cyan-600 text-black py-6 text-lg"
            >
              {generating ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  Генерация...
                </>
              ) : (
                <>
                  <ImageIcon className="h-5 w-5 mr-2" />
                  Сгенерировать Favicon
                </>
              )}
            </Button>
          </div>

          {/* Preview & Download */}
          <div className="space-y-6">
            {/* Live Preview */}
            <Card className="card-cyber border-cyan-500/30">
              <CardContent className="p-6">
                <h3 className="font-display font-bold mb-4 flex items-center gap-2">
                  <Eye className="h-4 w-4 text-cyan-400" />
                  Превью
                </h3>
                
                <div className="flex justify-center mb-6">
                  <div
                    className="flex items-center justify-center text-white font-bold"
                    style={{
                      width: 128,
                      height: 128,
                      backgroundColor: bgColor,
                      borderRadius: `${borderRadius}%`,
                      fontSize: `${fontSize * 1.28}px`,
                      fontFamily: fontFamily,
                      color: textColor,
                      backgroundImage: mode === 'upload' && uploadedImage ? `url(${uploadedImage})` : undefined,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center'
                    }}
                  >
                    {mode === 'text' && text}
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {[16, 32, 48, 64].map((size) => (
                    <div key={size} className="text-center">
                      <div
                        className="mx-auto flex items-center justify-center text-white font-bold border border-[var(--border)]"
                        style={{
                          width: size,
                          height: size,
                          backgroundColor: bgColor,
                          borderRadius: `${borderRadius * size / 128}px`,
                          fontSize: `${fontSize * size / 100}px`,
                          fontFamily: fontFamily,
                          color: textColor,
                          backgroundImage: mode === 'upload' && uploadedImage ? `url(${uploadedImage})` : undefined,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center'
                        }}
                      >
                        {mode === 'text' && text}
                      </div>
                      <p className="text-xs text-[var(--fg-muted)] mt-1">{size}px</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Generated Sizes */}
            {Object.keys(generatedSizes).length > 0 && (
              <Card className="card-cyber border-cyan-500/30">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-display font-bold">Скачать</h3>
                    <div className="flex gap-2">
                      <Button
                        onClick={downloadICO}
                        variant="outline"
                        size="sm"
                        className="border-cyan-500 text-cyan-400"
                      >
                        <Package className="h-4 w-4 mr-1" />
                        .ICO
                      </Button>
                      <Button
                        onClick={downloadAll}
                        variant="outline"
                        size="sm"
                        className="border-cyan-500 text-cyan-400"
                      >
                        <Download className="h-4 w-4 mr-1" />
                        Все PNG
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {faviconSizes.map(({ size, label, desc, icon: Icon }) => (
                      <div
                        key={size}
                        className="flex items-center justify-between p-3 rounded-lg border border-[var(--border)] hover:border-cyan-500/50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={generatedSizes[size]}
                            alt={`Favicon ${label}`}
                            className="w-10 h-10 rounded"
                          />
                          <div>
                            <p className="font-medium text-sm flex items-center gap-2">
                              <Icon className="h-3 w-3 text-cyan-400" />
                              {label}
                            </p>
                            <p className="text-xs text-[var(--fg-muted)]">{desc}</p>
                          </div>
                        </div>
                        <Button
                          onClick={() => downloadSingle(size)}
                          variant="ghost"
                          size="sm"
                          className="text-cyan-400 hover:text-cyan-300"
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* HTML Code */}
            {Object.keys(generatedSizes).length > 0 && (
              <Card className="card-cyber border-cyan-500/30">
                <CardContent className="p-6">
                  <h3 className="font-display font-bold mb-3">HTML код</h3>
                  <div className="bg-[var(--bg-secondary)] rounded-lg p-4 overflow-x-auto">
                    <pre className="text-xs text-[var(--fg-muted)] whitespace-pre-wrap">
{`<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="${bgColor}">`}
                    </pre>
                  </div>
                  <Button
                    onClick={() => {
                      navigator.clipboard.writeText(`<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="${bgColor}">`)
                      toast.success('Код скопирован!')
                    }}
                    variant="outline"
                    size="sm"
                    className="mt-3 w-full border-cyan-500/30 text-cyan-400"
                  >
                    Скопировать код
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Tips */}
        <Card className="card-cyber mt-6">
          <CardContent className="p-6">
            <h3 className="font-display font-bold mb-4">💡 Советы по созданию favicon</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
                <p className="font-medium text-cyan-400 mb-1">Простота</p>
                <p className="text-[var(--fg-muted)]">Используйте 1-2 символа или простой логотип для узнаваемости в малых размерах</p>
              </div>
              <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
                <p className="font-medium text-cyan-400 mb-1">Контраст</p>
                <p className="text-[var(--fg-muted)]">Выбирайте контрастные цвета фона и текста для хорошей видимости</p>
              </div>
              <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
                <p className="font-medium text-cyan-400 mb-1">Тестируйте</p>
                <p className="text-[var(--fg-muted)]">Проверьте как favicon выглядит в разных браузерах и на разных устройствах</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Hidden canvas for processing */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  )
}
