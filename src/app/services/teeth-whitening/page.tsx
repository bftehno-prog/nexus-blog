'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { Smile, ArrowLeft, Download, Upload, Loader2, ZoomIn, ZoomOut, RotateCcw, Wand2 } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import Link from 'next/link'

type Tool = 'brush' | 'eraser' | 'pan'

const presets = [
  { id: 'gentle', name: 'Нежное', intensity: 20, brightness: 5, warmth: 0 },
  { id: 'natural', name: 'Натуральное', intensity: 40, brightness: 10, warmth: -5 },
  { id: 'hollywood', name: 'Голливудское', intensity: 70, brightness: 20, warmth: -10 },
  { id: 'maximum', name: 'Максимальное', intensity: 100, brightness: 30, warmth: -15 },
]

export default function TeethWhiteningPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const originalCanvasRef = useRef<HTMLCanvasElement>(null)
  const maskCanvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [imageData, setImageData] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [detecting, setDetecting] = useState(false)
  const [tool, setTool] = useState<Tool>('brush')
  const [brushSize, setBrushSize] = useState(30)
  const [brushHardness, setBrushHardness] = useState(50)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isPanning, setIsPanning] = useState(false)
  const [lastPan, setLastPan] = useState({ x: 0, y: 0 })
  const [isDrawing, setIsDrawing] = useState(false)
  const [selectedPreset, setSelectedPreset] = useState('natural')
  const [intensity, setIntensity] = useState(40)
  const [brightness, setBrightness] = useState(10)
  const [warmth, setWarmth] = useState(-5)
  const [hasSelection, setHasSelection] = useState(false)

  // Draw canvases
  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current
    const originalCanvas = originalCanvasRef.current
    const maskCanvas = maskCanvasRef.current
    if (!canvas || !originalCanvas || !maskCanvas || !image) return

    const ctx = canvas.getContext('2d')
    const originalCtx = originalCanvas.getContext('2d')
    const maskCtx = maskCanvas.getContext('2d')
    if (!ctx || !originalCtx || !maskCtx) return

    // Set canvas size
    canvas.width = image.width
    canvas.height = image.height
    originalCanvas.width = image.width
    originalCanvas.height = image.height
    maskCanvas.width = image.width
    maskCanvas.height = image.height

    // Draw original image
    originalCtx.drawImage(image, 0, 0)
    
    // Apply whitening
    applyWhitening()
  }, [image])

  useEffect(() => {
    if (image) {
      drawCanvas()
    }
  }, [image, drawCanvas])

  // Apply whitening effect
  const applyWhitening = useCallback(() => {
    const canvas = canvasRef.current
    const originalCanvas = originalCanvasRef.current
    const maskCanvas = maskCanvasRef.current
    if (!canvas || !originalCanvas || !maskCanvas) return

    const ctx = canvas.getContext('2d')
    const originalCtx = originalCanvas.getContext('2d')
    const maskCtx = maskCanvas.getContext('2d')
    if (!ctx || !originalCtx || !maskCtx) return

    // Get original image data
    const originalData = originalCtx.getImageData(0, 0, canvas.width, canvas.height)
    const maskData = maskCtx.getImageData(0, 0, canvas.width, canvas.height)
    const outputData = ctx.createImageData(canvas.width, canvas.height)

    const original = originalData.data
    const mask = maskData.data
    const output = outputData.data

    for (let i = 0; i < original.length; i += 4) {
      const maskValue = mask[i + 3] / 255 // Alpha channel of mask
      const effectStrength = maskValue * (intensity / 100)

      if (effectStrength > 0) {
        // Get HSL values
        let r = original[i] / 255
        let g = original[i + 1] / 255
        let b = original[i + 2] / 255

        const max = Math.max(r, g, b)
        const min = Math.min(r, g, b)
        let h = 0, s = 0, l = (max + min) / 2

        if (max !== min) {
          const d = max - min
          s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
          switch (max) {
            case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
            case g: h = ((b - r) / d + 2) / 6; break
            case b: h = ((r - g) / d + 4) / 6; break
          }
        }

        // Apply whitening
        // Reduce saturation (yellow tones)
        s = Math.max(0, s * (1 - effectStrength * 0.8))
        
        // Increase lightness
        l = Math.min(1, l + (brightness / 100) * effectStrength)
        
        // Adjust hue towards cooler (blue) tone
        const warmthAdjust = (warmth / 360) * effectStrength
        h = (h + warmthAdjust + 1) % 1

        // Convert back to RGB
        let newR, newG, newB
        if (s === 0) {
          newR = newG = newB = l
        } else {
          const hue2rgb = (p: number, q: number, t: number) => {
            if (t < 0) t += 1
            if (t > 1) t -= 1
            if (t < 1/6) return p + (q - p) * 6 * t
            if (t < 1/2) return q
            if (t < 2/3) return p + (q - p) * (2/3 - t) * 6
            return p
          }
          const q = l < 0.5 ? l * (1 + s) : l + s - l * s
          const p = 2 * l - q
          newR = hue2rgb(p, q, h + 1/3)
          newG = hue2rgb(p, q, h)
          newB = hue2rgb(p, q, h - 1/3)
        }

        // Blend with original
        output[i] = Math.round((original[i] * (1 - effectStrength) + newR * 255 * effectStrength))
        output[i + 1] = Math.round((original[i + 1] * (1 - effectStrength) + newG * 255 * effectStrength))
        output[i + 2] = Math.round((original[i + 2] * (1 - effectStrength) + newB * 255 * effectStrength))
        output[i + 3] = original[i + 3]
      } else {
        output[i] = original[i]
        output[i + 1] = original[i + 1]
        output[i + 2] = original[i + 2]
        output[i + 3] = original[i + 3]
      }
    }

    ctx.putImageData(outputData, 0, 0)
  }, [intensity, brightness, warmth])

  useEffect(() => {
    if (image) {
      applyWhitening()
    }
  }, [intensity, brightness, warmth, image, applyWhitening])

  // Handle image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const img = new window.Image()
      img.onload = () => {
        setImage(img)
        setImageData(event.target?.result as string)
        clearMask()
        setZoom(1)
        setPan({ x: 0, y: 0 })
        setHasSelection(false)
      }
      img.src = event.target?.result as string
    }
    reader.readAsDataURL(file)
  }

  // Clear mask
  const clearMask = () => {
    const maskCanvas = maskCanvasRef.current
    if (!maskCanvas) return
    const maskCtx = maskCanvas.getContext('2d')
    if (!maskCtx) return
    maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height)
    setHasSelection(false)
  }

  // Auto detect teeth using AI
  const autoDetectTeeth = async () => {
    if (!imageData) return

    setDetecting(true)
    try {
      const response = await fetch('/api/teeth-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: imageData.split(',')[1] })
      })

      const data = await response.json()
      
      if (data.mask) {
        // Apply the mask from AI
        const maskCanvas = maskCanvasRef.current
        if (!maskCanvas) return
        const maskCtx = maskCanvas.getContext('2d')
        if (!maskCtx) return

        const maskImg = new window.Image()
        maskImg.onload = () => {
          maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height)
          maskCtx.drawImage(maskImg, 0, 0)
          setHasSelection(true)
          applyWhitening()
          toast.success('Зубы автоматически обнаружены!')
        }
        maskImg.src = `data:image/png;base64,${data.mask}`
      } else {
        toast.error('Не удалось обнаружить зубы. Используйте кисть для выделения.')
      }
    } catch (error) {
      console.error(error)
      toast.error('Ошибка при обнаружении зубов')
    } finally {
      setDetecting(false)
    }
  }

  // Drawing functions
  const getCanvasCoords = (e: React.MouseEvent) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }

    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    
    return {
      x: (e.clientX - rect.left) * scaleX / zoom - pan.x / zoom,
      y: (e.clientY - rect.top) * scaleY / zoom - pan.y / zoom
    }
  }

  const drawBrush = (e: React.MouseEvent, isStart: boolean = false) => {
    if (!isDrawing && !isStart) return
    if (tool === 'pan') return

    const maskCanvas = maskCanvasRef.current
    if (!maskCanvas) return
    const maskCtx = maskCanvas.getContext('2d')
    if (!maskCtx) return

    const { x, y } = getCanvasCoords(e)
    const size = brushSize
    const hardness = brushHardness / 100

    if (isStart) {
      maskCtx.beginPath()
    }

    if (tool === 'brush') {
      // Draw with gradient for feathered edges
      const gradient = maskCtx.createRadialGradient(x, y, 0, x, y, size)
      gradient.addColorStop(0, `rgba(255, 255, 255, ${hardness})`)
      gradient.addColorStop(0.5, `rgba(255, 255, 255, ${hardness * 0.5})`)
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0)')
      
      maskCtx.globalCompositeOperation = 'source-over'
      maskCtx.fillStyle = gradient
      maskCtx.beginPath()
      maskCtx.arc(x, y, size, 0, Math.PI * 2)
      maskCtx.fill()
      setHasSelection(true)
    } else if (tool === 'eraser') {
      maskCtx.globalCompositeOperation = 'destination-out'
      maskCtx.beginPath()
      maskCtx.arc(x, y, size, 0, Math.PI * 2)
      maskCtx.fill()
    }

    applyWhitening()
  }

  // Mouse handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (tool === 'pan') {
      setIsPanning(true)
      setLastPan({ x: e.clientX, y: e.clientY })
    } else {
      setIsDrawing(true)
      drawBrush(e, true)
    }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      const dx = e.clientX - lastPan.x
      const dy = e.clientY - lastPan.y
      setPan({ x: pan.x + dx, y: pan.y + dy })
      setLastPan({ x: e.clientX, y: e.clientY })
    } else if (isDrawing) {
      drawBrush(e)
    }
  }

  const handleMouseUp = () => {
    setIsDrawing(false)
    setIsPanning(false)
  }

  // Apply preset
  const applyPreset = (presetId: string) => {
    const preset = presets.find(p => p.id === presetId)
    if (preset) {
      setSelectedPreset(presetId)
      setIntensity(preset.intensity)
      setBrightness(preset.brightness)
      setWarmth(preset.warmth)
    }
  }

  // Download result
  const downloadResult = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const link = document.createElement('a')
    link.download = 'teeth-whitened.png'
    link.href = canvas.toDataURL('image/png')
    link.click()
    toast.success('Изображение сохранено')
  }

  // Reset view
  const resetView = () => {
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] pt-20 pb-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Link href="/services">
              <Button variant="ghost" size="sm" className="text-[var(--fg-muted)]">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Назад
              </Button>
            </Link>
            <h1 className="font-display text-2xl font-bold flex items-center gap-2">
              <Smile className="h-6 w-6 text-pink-400" />
              Отбеливание зубов
            </h1>
          </div>
          <Badge variant="outline" className="border-pink-500 text-pink-400">
            AI
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Canvas Area */}
          <div className="lg:col-span-3">
            <Card className="card-cyber border-pink-500/30">
              <CardContent className="p-4">
                {/* Hidden canvases */}
                <canvas ref={originalCanvasRef} className="hidden" />
                <canvas ref={maskCanvasRef} className="hidden" />
                
                {/* Main canvas */}
                <div className="relative overflow-hidden rounded-lg bg-[var(--bg-secondary)]" style={{ minHeight: '400px' }}>
                  {image ? (
                    <div
                      style={{
                        transform: `scale(${zoom}) translate(${pan.x / zoom}px, ${pan.y / zoom}px)`,
                        transformOrigin: 'center',
                        transition: isPanning ? 'none' : 'transform 0.1s'
                      }}
                    >
                      <canvas
                        ref={canvasRef}
                        className="max-w-full h-auto cursor-crosshair"
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUp}
                        onMouseLeave={handleMouseUp}
                      />
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-[400px]">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageUpload}
                      />
                      <Button
                        onClick={() => fileInputRef.current?.click()}
                        className="bg-pink-500 hover:bg-pink-600 text-black"
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        Загрузить фото
                      </Button>
                      <p className="text-[var(--fg-muted)] mt-4 text-sm">
                        Поддерживаются форматы JPG, PNG, WebP
                      </p>
                    </div>
                  )}
                </div>

                {/* Zoom controls */}
                {image && (
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => setZoom(Math.max(0.5, zoom - 0.25))}>
                        <ZoomOut className="h-4 w-4" />
                      </Button>
                      <span className="text-sm text-[var(--fg-muted)]">{Math.round(zoom * 100)}%</span>
                      <Button variant="outline" size="sm" onClick={() => setZoom(Math.min(3, zoom + 0.25))}>
                        <ZoomIn className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={resetView}>
                        <RotateCcw className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={autoDetectTeeth}
                        disabled={detecting}
                        className="border-pink-500 text-pink-400"
                      >
                        {detecting ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Wand2 className="h-4 w-4 mr-2" />
                        )}
                        Авто-определение
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={downloadResult}
                        className="border-pink-500 text-pink-400"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Скачать
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Controls */}
          <div className="space-y-4">
            {/* Tools */}
            <Card className="card-cyber border-pink-500/30">
              <CardContent className="p-4">
                <h3 className="font-display font-bold mb-3">Инструменты</h3>
                <div className="flex gap-2">
                  <Button
                    variant={tool === 'brush' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTool('brush')}
                    className={tool === 'brush' ? 'bg-pink-500 text-black' : ''}
                  >
                    Кисть
                  </Button>
                  <Button
                    variant={tool === 'eraser' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTool('eraser')}
                    className={tool === 'eraser' ? 'bg-pink-500 text-black' : ''}
                  >
                    Ластик
                  </Button>
                  <Button
                    variant={tool === 'pan' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTool('pan')}
                    className={tool === 'pan' ? 'bg-pink-500 text-black' : ''}
                  >
                    Перемещение
                  </Button>
                </div>

                <div className="mt-4 space-y-3">
                  <div>
                    <label className="text-xs text-[var(--fg-muted)]">Размер кисти: {brushSize}</label>
                    <input
                      type="range"
                      min="5"
                      max="100"
                      value={brushSize}
                      onChange={(e) => setBrushSize(parseInt(e.target.value))}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[var(--fg-muted)]">Жёсткость: {brushHardness}%</label>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={brushHardness}
                      onChange={(e) => setBrushHardness(parseInt(e.target.value))}
                      className="w-full"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Presets */}
            <Card className="card-cyber border-pink-500/30">
              <CardContent className="p-4">
                <h3 className="font-display font-bold mb-3">Пресеты</h3>
                <div className="grid grid-cols-2 gap-2">
                  {presets.map(preset => (
                    <button
                      key={preset.id}
                      onClick={() => applyPreset(preset.id)}
                      className={`p-2 rounded-lg border text-sm transition-colors ${
                        selectedPreset === preset.id
                          ? 'border-pink-500 bg-pink-500/10 text-pink-400'
                          : 'border-[var(--border)] hover:border-pink-500/50'
                      }`}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Advanced Settings */}
            <Card className="card-cyber border-pink-500/30">
              <CardContent className="p-4 space-y-4">
                <h3 className="font-display font-bold">Настройки</h3>
                
                <div>
                  <label className="text-xs text-[var(--fg-muted)]">Интенсивность: {intensity}%</label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={intensity}
                    onChange={(e) => {
                      setIntensity(parseInt(e.target.value))
                      setSelectedPreset('')
                    }}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="text-xs text-[var(--fg-muted)]">Яркость: {brightness}</label>
                  <input
                    type="range"
                    min="0"
                    max="50"
                    value={brightness}
                    onChange={(e) => {
                      setBrightness(parseInt(e.target.value))
                      setSelectedPreset('')
                    }}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="text-xs text-[var(--fg-muted)]">Теплота: {warmth}</label>
                  <input
                    type="range"
                    min="-30"
                    max="10"
                    value={warmth}
                    onChange={(e) => {
                      setWarmth(parseInt(e.target.value))
                      setSelectedPreset('')
                    }}
                    className="w-full"
                  />
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearMask}
                  className="w-full border-[var(--border)]"
                >
                  Очистить выделение
                </Button>
              </CardContent>
            </Card>

            {/* Instructions */}
            <Card className="card-cyber border-pink-500/30">
              <CardContent className="p-4">
                <h3 className="font-display font-bold mb-2">Инструкция</h3>
                <ol className="text-xs text-[var(--fg-muted)] space-y-1 list-decimal list-inside">
                  <li>Загрузите фото с улыбкой</li>
                  <li>Нажмите "Авто-определение" или выделите зубы кистью</li>
                  <li>Выберите пресет или настройте параметры</li>
                  <li>Скачайте результат</li>
                </ol>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
