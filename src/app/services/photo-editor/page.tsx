'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Slider } from '@/components/ui/slider'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Upload,
  Download,
  RotateCw,
  RotateCcw,
  FlipHorizontal,
  FlipVertical,
  Crop,
  Sun,
  Contrast,
  Palette,
  Sparkles,
  Undo,
  Redo,
  ZoomIn,
  ZoomOut,
  Move,
  Trash2,
  Image as ImageIcon,
  Sliders,
  Wand2,
  Camera,
  Info,
  Lock,
  Crown,
  Key,
  Loader2,
  Eraser,
  Droplet,
  FileImage,
  Check
} from 'lucide-react'

interface Filter {
  id: string
  name: string
  icon: React.ReactNode
  apply: (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => void
}

interface AdjustmentValues {
  brightness: number
  contrast: number
  saturation: number
  hue: number
  exposure: number
  blur: number
  sharpen: number
  vignette: number
}

interface HistoryState {
  imageData: ImageData
  adjustments: AdjustmentValues
}

interface ProAdjustments {
  denoise: number
  clarity: number
  vibrance: number
  splitToningHighlights: number
  splitToningShadows: number
  grain: number
}

const defaultAdjustments: AdjustmentValues = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  hue: 0,
  exposure: 100,
  blur: 0,
  sharpen: 0,
  vignette: 0
}

const defaultProAdjustments: ProAdjustments = {
  denoise: 0,
  clarity: 0,
  vibrance: 0,
  splitToningHighlights: 0,
  splitToningShadows: 0,
  grain: 0
}

// Helper functions for image processing
const applySharpen = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, amount: number) => {
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const data = imageData.data
  const width = canvas.width
  const height = canvas.height
  const copy = new Uint8ClampedArray(data)

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4
      
      for (let c = 0; c < 3; c++) {
        const val = copy[idx + c] * (1 + 4 * amount) -
          (copy[idx - 4 + c] + copy[idx + 4 + c] + copy[idx - width * 4 + c] + copy[idx + width * 4 + c]) * amount
        data[idx + c] = Math.max(0, Math.min(255, val))
      }
    }
  }

  ctx.putImageData(imageData, 0, 0)
}

const applyVignette = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, amount: number) => {
  const centerX = canvas.width / 2
  const centerY = canvas.height / 2
  const radius = Math.max(centerX, centerY)
  
  const gradient = ctx.createRadialGradient(centerX, centerY, radius * 0.3, centerX, centerY, radius)
  gradient.addColorStop(0, 'rgba(0,0,0,0)')
  gradient.addColorStop(1, `rgba(0,0,0,${amount * 0.8})`)
  
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, canvas.width, canvas.height)
}

export default function PhotoEditorPage() {
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [originalImage, setOriginalImage] = useState<HTMLImageElement | null>(null)
  const [adjustments, setAdjustments] = useState<AdjustmentValues>(defaultAdjustments)
  const [proAdjustments, setProAdjustments] = useState<ProAdjustments>(defaultProAdjustments)
  const [history, setHistory] = useState<HistoryState[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [zoom, setZoom] = useState(100)
  const [cropMode, setCropMode] = useState(false)
  const [cropArea, setCropArea] = useState({ x: 0, y: 0, width: 0, height: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [activeTab, setActiveTab] = useState('adjust')
  const [canvasDimensions, setCanvasDimensions] = useState({ width: 0, height: 0 })
  
  // Pro features access control
  const [hasProAccess, setHasProAccess] = useState(false)
  const [showProDialog, setShowProDialog] = useState(false)
  const [accessCode, setAccessCode] = useState('')
  const [verifyingCode, setVerifyingCode] = useState(false)
  
  // Pro tools
  const [bgRemoveMode, setBgRemoveMode] = useState(false)
  const [bgRemoveColor, setBgRemoveColor] = useState<{ r: number; g: number; b: number } | null>(null)
  const [bgRemoveTolerance, setBgRemoveTolerance] = useState(30)
  const [objectRemoveMode, setObjectRemoveMode] = useState(false)
  const [brushSize, setBrushSize] = useState(20)
  const [objectMask, setObjectMask] = useState<boolean[][] | null>(null)
  const [isPainting, setIsPainting] = useState(false)
  const [rawFile, setRawFile] = useState<File | null>(null)
  const [rawLoading, setRawLoading] = useState(false)
  
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // Check for stored pro access on mount
  useEffect(() => {
    const storedAccess = sessionStorage.getItem('photo-editor-pro-access')
    if (storedAccess === 'true') {
      setHasProAccess(true)
    }
  }, [])

  // Verify access code
  const handleVerifyCode = async () => {
    if (!accessCode.trim()) {
      toast.error('Введите код доступа')
      return
    }

    setVerifyingCode(true)
    try {
      const res = await fetch('/api/access-codes/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: accessCode }),
      })

      const data = await res.json()

      if (data.valid) {
        setHasProAccess(true)
        sessionStorage.setItem('photo-editor-pro-access', 'true')
        setShowProDialog(false)
        setAccessCode('')
        toast.success('Доступ к Pro функциям разблокирован!')
      } else {
        toast.error(data.error || 'Неверный код доступа')
      }
    } catch {
      toast.error('Ошибка проверки кода')
    } finally {
      setVerifyingCode(false)
    }
  }

  // Apply adjustments to canvas
  const applyAdjustments = useCallback(() => {
    if (!canvasRef.current || !originalImage) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas size
    canvas.width = originalImage.width
    canvas.height = originalImage.height

    // Build filter string
    const filters = [
      `brightness(${adjustments.brightness}%)`,
      `contrast(${adjustments.contrast}%)`,
      `saturate(${adjustments.saturation}%)`,
      `hue-rotate(${adjustments.hue}deg)`,
      `blur(${adjustments.blur}px)`
    ]

    ctx.filter = filters.join(' ')

    // Draw image
    ctx.drawImage(originalImage, 0, 0)

    // Reset filter for post-processing
    ctx.filter = 'none'

    // Apply exposure (simple approximation)
    if (adjustments.exposure !== 100) {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const data = imageData.data
      const factor = adjustments.exposure / 100

      for (let i = 0; i < data.length; i += 4) {
        data[i] = Math.min(255, data[i] * factor)
        data[i + 1] = Math.min(255, data[i + 1] * factor)
        data[i + 2] = Math.min(255, data[i + 2] * factor)
      }

      ctx.putImageData(imageData, 0, 0)
    }

    // Apply sharpen (unsharp mask approximation)
    if (adjustments.sharpen > 0) {
      applySharpen(ctx, canvas, adjustments.sharpen / 100)
    }

    // Apply vignette
    if (adjustments.vignette > 0) {
      applyVignette(ctx, canvas, adjustments.vignette / 100)
    }
  }, [originalImage, adjustments])

  // Handle image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Пожалуйста, загрузите изображение')
      return
    }

    if (file.size > 20 * 1024 * 1024) {
      toast.error('Размер файла не должен превышать 20MB')
      return
    }

    const img = new Image()
    img.onload = () => {
      setImage(img)
      setOriginalImage(img)
      setAdjustments(defaultAdjustments)
      setHistory([])
      setHistoryIndex(-1)
      setZoom(100)
      
      // Draw initial image
      const canvas = canvasRef.current
      if (canvas) {
        canvas.width = img.width
        canvas.height = img.height
        setCanvasDimensions({ width: img.width, height: img.height })
        const ctx = canvas.getContext('2d')
        if (ctx) {
          ctx.drawImage(img, 0, 0)
          // Save to history
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
          setHistory([{ imageData, adjustments: defaultAdjustments }])
          setHistoryIndex(0)
        }
      }
      
      toast.success('Изображение загружено')
    }
    img.src = URL.createObjectURL(file)
  }

  // Apply adjustments when they change
  useEffect(() => {
    if (originalImage) {
      applyAdjustments()
    }
  }, [adjustments, originalImage, applyAdjustments])

  // Save to history
  const saveToHistory = useCallback(() => {
    if (!canvasRef.current) return
    
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const newHistory = history.slice(0, historyIndex + 1)
    newHistory.push({ imageData, adjustments })
    
    setHistory(newHistory)
    setHistoryIndex(newHistory.length - 1)
  }, [history, historyIndex, adjustments])

  // Undo
  const handleUndo = () => {
    if (historyIndex <= 0) return
    
    const prevState = history[historyIndex - 1]
    if (!prevState || !canvasRef.current) return
    
    const ctx = canvasRef.current.getContext('2d')
    if (!ctx) return
    
    ctx.putImageData(prevState.imageData, 0, 0)
    setAdjustments(prevState.adjustments)
    setHistoryIndex(historyIndex - 1)
  }

  // Redo
  const handleRedo = () => {
    if (historyIndex >= history.length - 1) return
    
    const nextState = history[historyIndex + 1]
    if (!nextState || !canvasRef.current) return
    
    const ctx = canvasRef.current.getContext('2d')
    if (!ctx) return
    
    ctx.putImageData(nextState.imageData, 0, 0)
    setAdjustments(nextState.adjustments)
    setHistoryIndex(historyIndex + 1)
  }

  // Reset adjustments
  const handleReset = () => {
    setAdjustments(defaultAdjustments)
    if (originalImage && canvasRef.current) {
      const canvas = canvasRef.current
      const ctx = canvas.getContext('2d')
      if (ctx) {
        canvas.width = originalImage.width
        canvas.height = originalImage.height
        ctx.drawImage(originalImage, 0, 0)
      }
    }
    toast.success('Настройки сброшены')
  }

  // Rotate image
  const handleRotate = (direction: 'cw' | 'ccw') => {
    if (!canvasRef.current || !originalImage) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const tempCanvas = document.createElement('canvas')
    const tempCtx = tempCanvas.getContext('2d')
    if (!tempCtx) return

    // Store current state
    tempCanvas.width = canvas.width
    tempCanvas.height = canvas.height
    tempCtx.drawImage(canvas, 0, 0)

    // Rotate
    const angle = direction === 'cw' ? Math.PI / 2 : -Math.PI / 2
    canvas.width = tempCanvas.height
    canvas.height = tempCanvas.width

    ctx.save()
    ctx.translate(canvas.width / 2, canvas.height / 2)
    ctx.rotate(angle)
    ctx.drawImage(tempCanvas, -tempCanvas.width / 2, -tempCanvas.height / 2)
    ctx.restore()

    saveToHistory()
    toast.success(direction === 'cw' ? 'Поворот по часовой' : 'Поворот против часовой')
  }

  // Flip image
  const handleFlip = (direction: 'horizontal' | 'vertical') => {
    if (!canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const flippedData = new ImageData(canvas.width, canvas.height)
    const data = imageData.data
    const flipped = flippedData.data

    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        const srcIdx = (y * canvas.width + x) * 4
        const dstX = direction === 'horizontal' ? canvas.width - 1 - x : x
        const dstY = direction === 'vertical' ? canvas.height - 1 - y : y
        const dstIdx = (dstY * canvas.width + dstX) * 4

        flipped[dstIdx] = data[srcIdx]
        flipped[dstIdx + 1] = data[srcIdx + 1]
        flipped[dstIdx + 2] = data[srcIdx + 2]
        flipped[dstIdx + 3] = data[srcIdx + 3]
      }
    }

    ctx.putImageData(flippedData, 0, 0)
    saveToHistory()
    toast.success(direction === 'horizontal' ? 'Отражение по горизонтали' : 'Отражение по вертикали')
  }

  // Apply preset filter
  const applyFilter = (filterName: string) => {
    if (!canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const data = imageData.data

    switch (filterName) {
      case 'grayscale':
        for (let i = 0; i < data.length; i += 4) {
          const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114
          data[i] = data[i + 1] = data[i + 2] = gray
        }
        break

      case 'sepia':
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i], g = data[i + 1], b = data[i + 2]
          data[i] = Math.min(255, r * 0.393 + g * 0.769 + b * 0.189)
          data[i + 1] = Math.min(255, r * 0.349 + g * 0.686 + b * 0.168)
          data[i + 2] = Math.min(255, r * 0.272 + g * 0.534 + b * 0.131)
        }
        break

      case 'invert':
        for (let i = 0; i < data.length; i += 4) {
          data[i] = 255 - data[i]
          data[i + 1] = 255 - data[i + 1]
          data[i + 2] = 255 - data[i + 2]
        }
        break

      case 'vintage':
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i], g = data[i + 1], b = data[i + 2]
          data[i] = Math.min(255, r * 1.1 + 20)
          data[i + 1] = Math.min(255, g * 0.9)
          data[i + 2] = Math.min(255, b * 0.8)
        }
        break

      case 'cold':
        for (let i = 0; i < data.length; i += 4) {
          data[i] = Math.max(0, data[i] * 0.9)
          data[i + 1] = data[i + 1]
          data[i + 2] = Math.min(255, data[i + 2] * 1.2)
        }
        break

      case 'warm':
        for (let i = 0; i < data.length; i += 4) {
          data[i] = Math.min(255, data[i] * 1.2)
          data[i + 1] = data[i + 1]
          data[i + 2] = Math.max(0, data[i + 2] * 0.8)
        }
        break

      case 'dramatic':
        for (let i = 0; i < data.length; i += 4) {
          const factor = 1.3
          data[i] = Math.min(255, Math.max(0, ((data[i] / 255 - 0.5) * factor + 0.5) * 255))
          data[i + 1] = Math.min(255, Math.max(0, ((data[i + 1] / 255 - 0.5) * factor + 0.5) * 255))
          data[i + 2] = Math.min(255, Math.max(0, ((data[i + 2] / 255 - 0.5) * factor + 0.5) * 255))
        }
        break

      case 'fade':
        for (let i = 0; i < data.length; i += 4) {
          data[i] = Math.min(255, data[i] + (255 - data[i]) * 0.2)
          data[i + 1] = Math.min(255, data[i + 1] + (255 - data[i + 1]) * 0.2)
          data[i + 2] = Math.min(255, data[i + 2] + (255 - data[i + 2]) * 0.2)
        }
        break
    }

    ctx.putImageData(imageData, 0, 0)
    saveToHistory()
    toast.success('Фильтр применен')
  }

  // Crop functionality
  const handleCropMouseDown = (e: React.MouseEvent) => {
    if (!cropMode || !canvasRef.current) return

    const rect = canvasRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) * (canvasRef.current.width / rect.width)
    const y = (e.clientY - rect.top) * (canvasRef.current.height / rect.height)

    setIsDragging(true)
    setDragStart({ x, y })
    setCropArea({ x, y, width: 0, height: 0 })
  }

  const handleCropMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !cropMode || !canvasRef.current) return

    const rect = canvasRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) * (canvasRef.current.width / rect.width)
    const y = (e.clientY - rect.top) * (canvasRef.current.height / rect.height)

    const width = x - dragStart.x
    const height = y - dragStart.y

    setCropArea({
      x: width >= 0 ? dragStart.x : x,
      y: height >= 0 ? dragStart.y : y,
      width: Math.abs(width),
      height: Math.abs(height)
    })
  }

  const handleCropMouseUp = () => {
    setIsDragging(false)
  }

  const applyCrop = () => {
    if (!canvasRef.current || cropArea.width < 10 || cropArea.height < 10) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const imageData = ctx.getImageData(
      cropArea.x,
      cropArea.y,
      cropArea.width,
      cropArea.height
    )

    canvas.width = cropArea.width
    canvas.height = cropArea.height
    ctx.putImageData(imageData, 0, 0)

    setCropMode(false)
    setCropArea({ x: 0, y: 0, width: 0, height: 0 })
    saveToHistory()
    toast.success('Изображение обрезано')
  }

  // Download image
  const handleDownload = () => {
    if (!canvasRef.current) return

    const link = document.createElement('a')
    link.download = `edited-image-${Date.now()}.png`
    link.href = canvasRef.current.toDataURL('image/png')
    link.click()
    toast.success('Изображение скачано')
  }

  // Clear image
  const handleClear = () => {
    setImage(null)
    setOriginalImage(null)
    setAdjustments(defaultAdjustments)
    setProAdjustments(defaultProAdjustments)
    setHistory([])
    setHistoryIndex(-1)
    setZoom(100)
    setBgRemoveMode(false)
    setBgRemoveColor(null)
    setObjectRemoveMode(false)
    setObjectMask(null)
    setRawFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    toast.success('Изображение очищено')
  }

  // ============ PRO TOOLS ============

  // Background Removal - Pick color from image
  const handleBgColorPick = (e: React.MouseEvent) => {
    if (!bgRemoveMode || !canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()
    const x = Math.floor((e.clientX - rect.left) * (canvas.width / rect.width))
    const y = Math.floor((e.clientY - rect.top) * (canvas.height / rect.height))

    const imageData = ctx.getImageData(x, y, 1, 1)
    const [r, g, b] = imageData.data
    
    setBgRemoveColor({ r, g, b })
    toast.success(`Цвет выбран: RGB(${r}, ${g}, ${b})`)
  }

  // Background Removal - Apply removal
  const applyBackgroundRemoval = () => {
    if (!canvasRef.current || !bgRemoveColor) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const data = imageData.data
    const { r: targetR, g: targetG, b: targetB } = bgRemoveColor
    const tolerance = bgRemoveTolerance

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]

      // Calculate color distance
      const distance = Math.sqrt(
        Math.pow(r - targetR, 2) +
        Math.pow(g - targetG, 2) +
        Math.pow(b - targetB, 2)
      )

      if (distance <= tolerance) {
        // Make transparent
        data[i + 3] = 0
      }
    }

    ctx.putImageData(imageData, 0, 0)
    saveToHistory()
    toast.success('Фон удалён')
  }

  // Object Removal - Initialize mask
  const initObjectMask = () => {
    if (!canvasRef.current) return
    const canvas = canvasRef.current
    const mask = Array(canvas.height).fill(null).map(() => Array(canvas.width).fill(false))
    setObjectMask(mask)
  }

  // Object Removal - Paint on mask
  const handleObjectPaint = (e: React.MouseEvent) => {
    if (!objectRemoveMode || !canvasRef.current || !objectMask) return

    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const x = Math.floor((e.clientX - rect.left) * (canvas.width / rect.width))
    const y = Math.floor((e.clientY - rect.top) * (canvas.height / rect.height))

    // Draw visual feedback on a temporary overlay
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Mark area in mask
    const halfBrush = Math.floor(brushSize / 2)
    const newMask = objectMask.map(row => [...row])
    
    for (let dy = -halfBrush; dy <= halfBrush; dy++) {
      for (let dx = -halfBrush; dx <= halfBrush; dx++) {
        const ny = y + dy
        const nx = x + dx
        if (ny >= 0 && ny < newMask.length && nx >= 0 && nx < newMask[0].length) {
          // Circle brush
          if (dx * dx + dy * dy <= halfBrush * halfBrush) {
            newMask[ny][nx] = true
          }
        }
      }
    }
    
    setObjectMask(newMask)

    // Draw red overlay for visual feedback
    ctx.save()
    ctx.globalAlpha = 0.5
    ctx.fillStyle = 'red'
    ctx.beginPath()
    ctx.arc(x, y, halfBrush, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  // Object Removal - Apply inpainting (content-aware fill)
  const applyObjectRemoval = () => {
    if (!canvasRef.current || !objectMask) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const data = imageData.data
    const width = canvas.width
    const height = canvas.height

    // Simple content-aware fill using surrounding pixels
    // This is a basic implementation - for better results, use AI models
    const iterations = 10

    for (let iter = 0; iter < iterations; iter++) {
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          if (objectMask[y] && objectMask[y][x]) {
            const idx = (y * width + x) * 4
            
            // Collect surrounding non-masked pixels
            const neighbors: { r: number; g: number; b: number }[] = []
            
            for (let dy = -3; dy <= 3; dy++) {
              for (let dx = -3; dx <= 3; dx++) {
                const ny = y + dy
                const nx = x + dx
                if (ny >= 0 && ny < height && nx >= 0 && nx < width) {
                  if (!objectMask[ny] || !objectMask[ny][nx]) {
                    const nIdx = (ny * width + nx) * 4
                    neighbors.push({
                      r: data[nIdx],
                      g: data[nIdx + 1],
                      b: data[nIdx + 2]
                    })
                  }
                }
              }
            }

            if (neighbors.length > 0) {
              // Average of neighbors
              const avgR = neighbors.reduce((sum, n) => sum + n.r, 0) / neighbors.length
              const avgG = neighbors.reduce((sum, n) => sum + n.g, 0) / neighbors.length
              const avgB = neighbors.reduce((sum, n) => sum + n.b, 0) / neighbors.length
              
              // Add some randomness for texture
              const noise = (Math.random() - 0.5) * 10
              data[idx] = Math.max(0, Math.min(255, avgR + noise))
              data[idx + 1] = Math.max(0, Math.min(255, avgG + noise))
              data[idx + 2] = Math.max(0, Math.min(255, avgB + noise))
            }
          }
        }
      }
    }

    ctx.putImageData(imageData, 0, 0)
    setObjectMask(null)
    setObjectRemoveMode(false)
    saveToHistory()
    toast.success('Объект удалён')
  }

  // RAW File Processing
  const handleRawFile = async (file: File) => {
    setRawLoading(true)
    
    try {
      // For RAW files, we'll use a simplified approach
      // Real RAW processing would need server-side libraries like rawpy (Python)
      // Here we convert what we can client-side
      
      const arrayBuffer = await file.arrayBuffer()
      const bytes = new Uint8Array(arrayBuffer)
      
      // Check for common RAW signatures
      const isRaw = 
        file.name.toLowerCase().endsWith('.dng') ||
        file.name.toLowerCase().endsWith('.nef') ||
        file.name.toLowerCase().endsWith('.cr2') ||
        file.name.toLowerCase().endsWith('.cr3') ||
        file.name.toLowerCase().endsWith('.arw') ||
        file.name.toLowerCase().endsWith('.orf') ||
        file.name.toLowerCase().endsWith('.rw2')
      
      if (isRaw) {
        // Try to extract embedded preview JPEG from RAW
        // This is a simplified extraction - look for JPEG signature
        let jpegStart = -1
        let jpegEnd = -1
        
        for (let i = 0; i < bytes.length - 4; i++) {
          // JPEG SOI marker (FFD8)
          if (bytes[i] === 0xFF && bytes[i + 1] === 0xD8) {
            jpegStart = i
          }
          // JPEG EOI marker (FFD9)
          if (jpegStart !== -1 && bytes[i] === 0xFF && bytes[i + 1] === 0xD9) {
            jpegEnd = i + 2
            break
          }
        }
        
        if (jpegStart !== -1 && jpegEnd !== -1) {
          // Extract embedded JPEG
          const jpegData = bytes.slice(jpegStart, jpegEnd)
          const blob = new Blob([jpegData], { type: 'image/jpeg' })
          const url = URL.createObjectURL(blob)
          
          const img = new Image()
          img.onload = () => {
            setImage(img)
            setOriginalImage(img)
            setAdjustments(defaultAdjustments)
            setProAdjustments(defaultProAdjustments)
            setHistory([])
            setHistoryIndex(-1)
            setZoom(100)
            setRawFile(file)
            
            const canvas = canvasRef.current
            if (canvas) {
              canvas.width = img.width
              canvas.height = img.height
              setCanvasDimensions({ width: img.width, height: img.height })
              const ctx = canvas.getContext('2d')
              if (ctx) {
                ctx.drawImage(img, 0, 0)
                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
                setHistory([{ imageData, adjustments: defaultAdjustments }])
                setHistoryIndex(0)
              }
            }
            
            toast.success(`RAW файл загружен: ${file.name}`)
            setRawLoading(false)
          }
          img.onerror = () => {
            toast.error('Не удалось извлечь превью из RAW файла')
            setRawLoading(false)
          }
          img.src = url
        } else {
          // No embedded JPEG found, show error
          toast.error('Не удалось извлечь превью из RAW файла. Попробуйте конвертировать в JPEG/DNG.')
          setRawLoading(false)
        }
      } else {
        // Not a recognized RAW format
        toast.error('Неподдерживаемый формат RAW')
        setRawLoading(false)
      }
    } catch (error) {
      console.error('RAW processing error:', error)
      toast.error('Ошибка обработки RAW файла')
      setRawLoading(false)
    }
  }

  // Download as PNG with transparency support
  const handleDownloadTransparent = () => {
    if (!canvasRef.current) return

    const link = document.createElement('a')
    link.download = `edited-image-${Date.now()}.png`
    link.href = canvasRef.current.toDataURL('image/png')
    link.click()
    toast.success('Изображение скачано с прозрачностью')
  }

  const filters = [
    { id: 'grayscale', name: 'Ч/Б', color: 'bg-gray-500' },
    { id: 'sepia', name: 'Сепия', color: 'bg-amber-600' },
    { id: 'invert', name: 'Инверсия', color: 'bg-purple-500' },
    { id: 'vintage', name: 'Винтаж', color: 'bg-yellow-700' },
    { id: 'cold', name: 'Холод', color: 'bg-blue-500' },
    { id: 'warm', name: 'Тепло', color: 'bg-orange-500' },
    { id: 'dramatic', name: 'Драма', color: 'bg-red-800' },
    { id: 'fade', name: 'Выцвет', color: 'bg-slate-400' }
  ]

  return (
    <div className="min-h-screen bg-[var(--bg)] pt-20 pb-8">
      <div className="container mx-auto px-4 max-w-7xl">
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
              <Camera className="h-6 w-6 text-[var(--accent)]" />
              Фоторедактор
            </h1>
          </div>
          
          {image && (
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleUndo}
                disabled={historyIndex <= 0}
                className="text-[var(--fg-muted)]"
              >
                <Undo className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRedo}
                disabled={historyIndex >= history.length - 1}
                className="text-[var(--fg-muted)]"
              >
                <Redo className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleReset}
                className="border-[var(--border)]"
              >
                Сбросить
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleClear}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Очистить
              </Button>
              <Button
                className="btn-cyber"
                onClick={handleDownload}
              >
                <Download className="h-4 w-4 mr-2" />
                Скачать
              </Button>
            </div>
          )}
        </div>

        {!image ? (
          /* Upload Area */
          <Card className="card-cyber">
            <div className="corner-deco tl" />
            <div className="corner-deco tr" />
            <div className="corner-deco bl" />
            <div className="corner-deco br" />
            
            <CardContent className="py-16">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
              />
              
              <div
                className="border-2 border-dashed border-[var(--border)] rounded-lg p-16 text-center cursor-pointer hover:border-[var(--accent)] transition-colors"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-16 w-16 mx-auto text-[var(--fg-muted)] mb-6" />
                <h3 className="text-xl font-display font-bold mb-2">
                  Загрузите изображение
                </h3>
                <p className="text-[var(--fg-muted)] mb-4">
                  Перетащите файл сюда или кликните для выбора
                </p>
                <p className="text-xs text-[var(--fg-muted)]">
                  PNG, JPG, WebP, GIF (макс. 20MB)
                </p>
              </div>

              {/* Features Info */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
                <div className="text-center p-4">
                  <Sliders className="h-8 w-8 mx-auto text-[var(--accent)] mb-2" />
                  <h4 className="font-bold mb-1">Настройки</h4>
                  <p className="text-xs text-[var(--fg-muted)]">
                    Яркость, контраст, насыщенность
                  </p>
                </div>
                <div className="text-center p-4">
                  <Wand2 className="h-8 w-8 mx-auto text-[var(--accent)] mb-2" />
                  <h4 className="font-bold mb-1">Фильтры</h4>
                  <p className="text-xs text-[var(--fg-muted)]">
                    Ч/Б, сепия, винтаж
                  </p>
                </div>
                <div className="text-center p-4">
                  <Crop className="h-8 w-8 mx-auto text-[var(--accent)] mb-2" />
                  <h4 className="font-bold mb-1">Трансформации</h4>
                  <p className="text-xs text-[var(--fg-muted)]">
                    Обрезка, поворот
                  </p>
                </div>
                <div className="text-center p-4 relative">
                  <div className="absolute -top-1 -right-1 px-1.5 py-0.5 bg-yellow-500 text-[10px] font-bold rounded text-black">
                    PRO
                  </div>
                  <Crown className="h-8 w-8 mx-auto text-yellow-500 mb-2" />
                  <h4 className="font-bold mb-1">Pro функции</h4>
                  <p className="text-xs text-[var(--fg-muted)]">
                    Вибрация, чёткость, профили
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          /* Editor */
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Canvas Area */}
            <div className="lg:col-span-3">
              <Card className="card-cyber overflow-hidden">
                <div className="corner-deco tl" />
                <div className="corner-deco tr" />
                <div className="corner-deco bl" />
                <div className="corner-deco br" />
                
                <CardContent className="p-4">
                  {/* Zoom Controls */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setZoom(Math.max(10, zoom - 10))}
                        className="text-[var(--fg-muted)]"
                      >
                        <ZoomOut className="h-4 w-4" />
                      </Button>
                      <Badge variant="outline" className="border-[var(--border)]">
                        {zoom}%
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setZoom(Math.min(200, zoom + 10))}
                        className="text-[var(--fg-muted)]"
                      >
                        <ZoomIn className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    {cropMode && (
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setCropMode(false)
                            setCropArea({ x: 0, y: 0, width: 0, height: 0 })
                          }}
                          className="border-[var(--border)]"
                        >
                          Отмена
                        </Button>
                        <Button
                          className="btn-cyber"
                          size="sm"
                          onClick={applyCrop}
                          disabled={cropArea.width < 10 || cropArea.height < 10}
                        >
                          Применить обрезку
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Canvas Container */}
                  <div 
                    ref={containerRef}
                    className="relative bg-[var(--bg-secondary)] rounded-lg overflow-auto flex items-center justify-center"
                    style={{ minHeight: '400px', maxHeight: '70vh' }}
                  >
                    <canvas
                      ref={canvasRef}
                      className="max-w-full h-auto"
                      style={{ 
                        transform: `scale(${zoom / 100})`,
                        transformOrigin: 'center',
                        cursor: cropMode ? 'crosshair' : 'default'
                      }}
                      onMouseDown={cropMode ? handleCropMouseDown : undefined}
                      onMouseMove={cropMode ? handleCropMouseMove : undefined}
                      onMouseUp={cropMode ? handleCropMouseUp : undefined}
                      onMouseLeave={cropMode ? handleCropMouseUp : undefined}
                    />
                    
                    {/* Crop Overlay */}
                    {cropMode && cropArea.width > 0 && cropArea.height > 0 && canvasDimensions.width > 0 && (
                      <div
                        className="absolute border-2 border-white pointer-events-none"
                        style={{
                          left: `${(cropArea.x / canvasDimensions.width) * 100}%`,
                          top: `${(cropArea.y / canvasDimensions.height) * 100}%`,
                          width: `${(cropArea.width / canvasDimensions.width) * 100}%`,
                          height: `${(cropArea.height / canvasDimensions.height) * 100}%`,
                          boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.5)'
                        }}
                      />
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Controls Sidebar */}
            <div className="lg:col-span-1">
              <Card className="card-cyber">
                <div className="corner-deco tl" />
                <div className="corner-deco tr" />
                <div className="corner-deco bl" />
                <div className="corner-deco br" />
                
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="w-full grid grid-cols-4">
                    <TabsTrigger value="adjust" className="text-xs">
                      <Sliders className="h-3 w-3 mr-1" />
                      Настр.
                    </TabsTrigger>
                    <TabsTrigger value="filters" className="text-xs">
                      <Wand2 className="h-3 w-3 mr-1" />
                      Фильтры
                    </TabsTrigger>
                    <TabsTrigger value="transform" className="text-xs">
                      <Crop className="h-3 w-3 mr-1" />
                      Трансф.
                    </TabsTrigger>
                    <TabsTrigger value="pro" className="text-xs">
                      {hasProAccess ? (
                        <Crown className="h-3 w-3 mr-1 text-yellow-500" />
                      ) : (
                        <Lock className="h-3 w-3 mr-1" />
                      )}
                      Pro
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="adjust" className="p-4 space-y-4 max-h-[60vh] overflow-y-auto">
                    {/* Brightness */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-sm flex items-center gap-2">
                          <Sun className="h-4 w-4 text-[var(--accent)]" />
                          Яркость
                        </label>
                        <span className="text-xs text-[var(--fg-muted)]">{adjustments.brightness}%</span>
                      </div>
                      <Slider
                        value={[adjustments.brightness]}
                        min={0}
                        max={200}
                        step={1}
                        onValueChange={([v]) => setAdjustments(a => ({ ...a, brightness: v }))}
                      />
                    </div>

                    {/* Contrast */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-sm flex items-center gap-2">
                          <Contrast className="h-4 w-4 text-[var(--accent)]" />
                          Контраст
                        </label>
                        <span className="text-xs text-[var(--fg-muted)]">{adjustments.contrast}%</span>
                      </div>
                      <Slider
                        value={[adjustments.contrast]}
                        min={0}
                        max={200}
                        step={1}
                        onValueChange={([v]) => setAdjustments(a => ({ ...a, contrast: v }))}
                      />
                    </div>

                    {/* Saturation */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-sm flex items-center gap-2">
                          <Palette className="h-4 w-4 text-[var(--accent)]" />
                          Насыщенность
                        </label>
                        <span className="text-xs text-[var(--fg-muted)]">{adjustments.saturation}%</span>
                      </div>
                      <Slider
                        value={[adjustments.saturation]}
                        min={0}
                        max={200}
                        step={1}
                        onValueChange={([v]) => setAdjustments(a => ({ ...a, saturation: v }))}
                      />
                    </div>

                    {/* Hue */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-sm flex items-center gap-2">
                          <Sparkles className="h-4 w-4 text-[var(--accent)]" />
                          Оттенок
                        </label>
                        <span className="text-xs text-[var(--fg-muted)]">{adjustments.hue}°</span>
                      </div>
                      <Slider
                        value={[adjustments.hue]}
                        min={-180}
                        max={180}
                        step={1}
                        onValueChange={([v]) => setAdjustments(a => ({ ...a, hue: v }))}
                      />
                    </div>

                    {/* Exposure */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-sm flex items-center gap-2">
                          <Sun className="h-4 w-4 text-[var(--accent)]" />
                          Экспозиция
                        </label>
                        <span className="text-xs text-[var(--fg-muted)]">{adjustments.exposure}%</span>
                      </div>
                      <Slider
                        value={[adjustments.exposure]}
                        min={0}
                        max={200}
                        step={1}
                        onValueChange={([v]) => setAdjustments(a => ({ ...a, exposure: v }))}
                      />
                    </div>

                    {/* Blur */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-sm">Размытие</label>
                        <span className="text-xs text-[var(--fg-muted)]">{adjustments.blur}px</span>
                      </div>
                      <Slider
                        value={[adjustments.blur]}
                        min={0}
                        max={20}
                        step={0.5}
                        onValueChange={([v]) => setAdjustments(a => ({ ...a, blur: v }))}
                      />
                    </div>

                    {/* Sharpen */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-sm">Резкость</label>
                        <span className="text-xs text-[var(--fg-muted)]">{adjustments.sharpen}%</span>
                      </div>
                      <Slider
                        value={[adjustments.sharpen]}
                        min={0}
                        max={100}
                        step={1}
                        onValueChange={([v]) => setAdjustments(a => ({ ...a, sharpen: v }))}
                      />
                    </div>

                    {/* Vignette */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-sm">Виньетирование</label>
                        <span className="text-xs text-[var(--fg-muted)]">{adjustments.vignette}%</span>
                      </div>
                      <Slider
                        value={[adjustments.vignette]}
                        min={0}
                        max={100}
                        step={1}
                        onValueChange={([v]) => setAdjustments(a => ({ ...a, vignette: v }))}
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="filters" className="p-4 space-y-3 max-h-[60vh] overflow-y-auto">
                    <p className="text-xs text-[var(--fg-muted)] mb-4">
                      Кликните на фильтр для применения
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {filters.map(filter => (
                        <Button
                          key={filter.id}
                          variant="outline"
                          className={`h-auto py-3 flex flex-col items-center gap-2 border-[var(--border)] hover:border-[var(--accent)]`}
                          onClick={() => applyFilter(filter.id)}
                        >
                          <div className={`w-6 h-6 rounded-full ${filter.color}`} />
                          <span className="text-xs">{filter.name}</span>
                        </Button>
                      ))}
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-[var(--border)]">
                      <div className="flex items-center gap-2 text-xs text-[var(--fg-muted)]">
                        <Info className="h-3 w-3" />
                        <span>Фильтры применяются к текущему состоянию</span>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="transform" className="p-4 space-y-3 max-h-[60vh] overflow-y-auto">
                    {/* Rotate */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Поворот</label>
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          variant="outline"
                          className="border-[var(--border)]"
                          onClick={() => handleRotate('ccw')}
                        >
                          <RotateCcw className="h-4 w-4 mr-2" />
                          Влево
                        </Button>
                        <Button
                          variant="outline"
                          className="border-[var(--border)]"
                          onClick={() => handleRotate('cw')}
                        >
                          <RotateCw className="h-4 w-4 mr-2" />
                          Вправо
                        </Button>
                      </div>
                    </div>

                    {/* Flip */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Отражение</label>
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          variant="outline"
                          className="border-[var(--border)]"
                          onClick={() => handleFlip('horizontal')}
                        >
                          <FlipHorizontal className="h-4 w-4 mr-2" />
                          По гориз.
                        </Button>
                        <Button
                          variant="outline"
                          className="border-[var(--border)]"
                          onClick={() => handleFlip('vertical')}
                        >
                          <FlipVertical className="h-4 w-4 mr-2" />
                          По верт.
                        </Button>
                      </div>
                    </div>

                    {/* Crop */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Обрезка</label>
                      <Button
                        variant={cropMode ? 'default' : 'outline'}
                        className={`w-full ${cropMode ? 'btn-cyber' : 'border-[var(--border)]'}`}
                        onClick={() => setCropMode(!cropMode)}
                      >
                        <Crop className="h-4 w-4 mr-2" />
                        {cropMode ? 'Режим обрезки активен' : 'Обрезать'}
                      </Button>
                      {cropMode && (
                        <p className="text-xs text-[var(--fg-muted)]">
                          Выделите область на изображении для обрезки
                        </p>
                      )}
                    </div>
                  </TabsContent>

                  {/* Pro Features Tab */}
                  <TabsContent value="pro" className="p-4 space-y-4 max-h-[60vh] overflow-y-auto">
                    {hasProAccess ? (
                      <>
                        <div className="flex items-center gap-2 mb-4">
                          <Crown className="h-4 w-4 text-yellow-500" />
                          <span className="text-sm font-medium text-yellow-500">Pro функции</span>
                        </div>
                        
                        {/* Vibrance */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="text-sm">Вибрация</label>
                            <span className="text-xs text-[var(--fg-muted)]">{proAdjustments.vibrance}%</span>
                          </div>
                          <Slider
                            value={[proAdjustments.vibrance]}
                            min={-100}
                            max={100}
                            step={1}
                            onValueChange={([v]) => setProAdjustments(a => ({ ...a, vibrance: v }))}
                          />
                          <p className="text-xs text-[var(--fg-muted)]">Усиливает насыщенность приглушённых цветов</p>
                        </div>

                        {/* Clarity */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="text-sm">Чёткость</label>
                            <span className="text-xs text-[var(--fg-muted)]">{proAdjustments.clarity}%</span>
                          </div>
                          <Slider
                            value={[proAdjustments.clarity]}
                            min={-100}
                            max={100}
                            step={1}
                            onValueChange={([v]) => setProAdjustments(a => ({ ...a, clarity: v }))}
                          />
                          <p className="text-xs text-[var(--fg-muted)]">Локальный контраст для деталей</p>
                        </div>

                        {/* Denoise */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="text-sm">Шумоподавление</label>
                            <span className="text-xs text-[var(--fg-muted)]">{proAdjustments.denoise}%</span>
                          </div>
                          <Slider
                            value={[proAdjustments.denoise]}
                            min={0}
                            max={100}
                            step={1}
                            onValueChange={([v]) => setProAdjustments(a => ({ ...a, denoise: v }))}
                          />
                        </div>

                        {/* Split Toning */}
                        <div className="space-y-2 pt-4 border-t border-[var(--border)]">
                          <label className="text-sm font-medium">Разделение тонов</label>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <label className="text-xs text-[var(--fg-muted)]">Света</label>
                              <span className="text-xs text-[var(--fg-muted)]">{proAdjustments.splitToningHighlights}°</span>
                            </div>
                            <Slider
                              value={[proAdjustments.splitToningHighlights]}
                              min={0}
                              max={360}
                              step={1}
                              onValueChange={([v]) => setProAdjustments(a => ({ ...a, splitToningHighlights: v }))}
                            />
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <label className="text-xs text-[var(--fg-muted)]">Тени</label>
                              <span className="text-xs text-[var(--fg-muted)]">{proAdjustments.splitToningShadows}°</span>
                            </div>
                            <Slider
                              value={[proAdjustments.splitToningShadows]}
                              min={0}
                              max={360}
                              step={1}
                              onValueChange={([v]) => setProAdjustments(a => ({ ...a, splitToningShadows: v }))}
                            />
                          </div>
                        </div>

                        {/* Film Grain */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="text-sm">Зернистость плёнки</label>
                            <span className="text-xs text-[var(--fg-muted)]">{proAdjustments.grain}%</span>
                          </div>
                          <Slider
                            value={[proAdjustments.grain]}
                            min={0}
                            max={100}
                            step={1}
                            onValueChange={([v]) => setProAdjustments(a => ({ ...a, grain: v }))}
                          />
                        </div>

                        {/* Pro Filters */}
                        <div className="pt-4 border-t border-[var(--border)]">
                          <label className="text-sm font-medium mb-3 block">Pro фильтры</label>
                          <div className="grid grid-cols-2 gap-2">
                            <Button
                              variant="outline"
                              className="border-[var(--border)] hover:border-[var(--accent)]"
                              onClick={() => {
                                setProAdjustments({ ...proAdjustments, vibrance: 30, clarity: 20 })
                                toast.success('Профиль "Kinetic" применён')
                              }}
                            >
                              <span className="text-xs">🎬 Kinetic</span>
                            </Button>
                            <Button
                              variant="outline"
                              className="border-[var(--border)] hover:border-[var(--accent)]"
                              onClick={() => {
                                setProAdjustments({ ...proAdjustments, vibrance: -20, grain: 40, splitToningHighlights: 45 })
                                toast.success('Профиль "Noir" применён')
                              }}
                            >
                              <span className="text-xs"> Noir</span>
                            </Button>
                            <Button
                              variant="outline"
                              className="border-[var(--border)] hover:border-[var(--accent)]"
                              onClick={() => {
                                setProAdjustments({ ...proAdjustments, vibrance: 50, splitToningHighlights: 180, splitToningShadows: 220 })
                                toast.success('Профиль "Neon" применён')
                              }}
                            >
                              <span className="text-xs"> Neon</span>
                            </Button>
                            <Button
                              variant="outline"
                              className="border-[var(--border)] hover:border-[var(--accent)]"
                              onClick={() => {
                                setProAdjustments({ ...proAdjustments, clarity: -30, grain: 20 })
                                toast.success('Профиль "Dream" применён')
                              }}
                            >
                              <span className="text-xs"> Dream</span>
                            </Button>
                          </div>
                        </div>

                        <Button
                          variant="outline"
                          className="w-full border-[var(--border)] mt-4"
                          onClick={() => setProAdjustments(defaultProAdjustments)}
                        >
                          Сбросить Pro настройки
                        </Button>
                      </>
                    ) : (
                      <div className="text-center py-8">
                        <Lock className="h-12 w-12 mx-auto text-[var(--fg-muted)] mb-4" />
                        <h3 className="font-display font-bold mb-2">Pro функции</h3>
                        <p className="text-sm text-[var(--fg-muted)] mb-4">
                          Введите код доступа для разблокировки расширенных функций
                        </p>
                        <div className="space-y-3">
                          <input
                            type="text"
                            value={accessCode}
                            onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                            placeholder="Введите код доступа"
                            className="w-full px-3 py-2 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-lg text-center font-mono tracking-widest"
                            maxLength={16}
                          />
                          <Button
                            className="btn-cyber w-full"
                            onClick={handleVerifyCode}
                            disabled={verifyingCode}
                          >
                            {verifyingCode ? (
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            ) : (
                              <Key className="h-4 w-4 mr-2" />
                            )}
                            Разблокировать
                          </Button>
                        </div>
                        <p className="text-xs text-[var(--fg-muted)] mt-4">
                          Получите код доступа у администратора
                        </p>
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </Card>

              {/* Image Info */}
              <Card className="card-cyber mt-4">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <ImageIcon className="h-4 w-4 text-[var(--accent)]" />
                    <span className="text-sm font-medium">Информация</span>
                  </div>
                  <div className="text-xs text-[var(--fg-muted)] space-y-1">
                    <p>Размер: {canvasDimensions.width} x {canvasDimensions.height} px</p>
                    <p>История: {historyIndex + 1} / {history.length}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
