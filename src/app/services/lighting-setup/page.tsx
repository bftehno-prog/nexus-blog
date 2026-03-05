'use client'

import { useState, useRef, useCallback } from 'react'
import { Lightbulb, ArrowLeft, Download, RotateCcw } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import Link from 'next/link'

interface Light {
  id: string
  type: 'key' | 'fill' | 'rim' | 'background' | 'hair'
  x: number
  y: number
  intensity: number
  angle: number
  modifier: 'none' | 'softbox' | 'umbrella' | 'beauty-dish' | 'snoot'
  color: string
}

const lightTypes = [
  { id: 'key', name: 'Key Light', color: '#fbbf24' },
  { id: 'fill', name: 'Fill Light', color: '#60a5fa' },
  { id: 'rim', name: 'Rim Light', color: '#f472b6' },
  { id: 'background', name: 'Background', color: '#34d399' },
  { id: 'hair', name: 'Hair Light', color: '#a78bfa' },
]

const modifiers = [
  { id: 'none', name: 'Без модификатора' },
  { id: 'softbox', name: 'Софтбокс' },
  { id: 'umbrella', name: 'Зонт' },
  { id: 'beauty-dish', name: 'Beauty Dish' },
  { id: 'snoot', name: 'Снот' },
]

const presets = [
  { id: 'rembrandt', name: 'Рембрандт', description: 'Классическая схема с треугольником света' },
  { id: 'butterfly', name: 'Бабочка', description: 'Ровное освещение сверху' },
  { id: 'split', name: 'Сплит', description: 'Драматичное разделение пополам' },
  { id: 'loop', name: 'Луп', description: 'Мягкая тень от носа' },
  { id: 'broad', name: 'Broad', description: 'Широкое освещение' },
  { id: 'short', name: 'Short', description: 'Короткое освещение' },
  { id: 'clamshell', name: 'Clamshell', description: 'Мягкое beauty-освещение' },
  { id: 'high-key', name: 'High Key', description: 'Светлое, воздушное' },
]

export default function LightingSetupPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [lights, setLights] = useState<Light[]>([])
  const [selectedLight, setSelectedLight] = useState<string | null>(null)
  const [dragging, setDragging] = useState<string | null>(null)

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height

    // Clear canvas
    ctx.fillStyle = '#1a1a2e'
    ctx.fillRect(0, 0, width, height)

    // Draw grid
    ctx.strokeStyle = '#2a2a4e'
    ctx.lineWidth = 1
    for (let i = 0; i < width; i += 40) {
      ctx.beginPath()
      ctx.moveTo(i, 0)
      ctx.lineTo(i, height)
      ctx.stroke()
    }
    for (let i = 0; i < height; i += 40) {
      ctx.beginPath()
      ctx.moveTo(0, i)
      ctx.lineTo(width, i)
      ctx.stroke()
    }

    // Draw subject (center)
    const centerX = width / 2
    const centerY = height / 2
    
    // Subject body
    ctx.beginPath()
    ctx.arc(centerX, centerY - 40, 50, 0, Math.PI * 2)
    ctx.fillStyle = '#3a3a5e'
    ctx.fill()
    ctx.strokeStyle = '#5a5a8e'
    ctx.lineWidth = 2
    ctx.stroke()

    // Draw camera
    ctx.fillStyle = '#4a4a6e'
    ctx.fillRect(centerX - 20, height - 60, 40, 30)
    ctx.fillStyle = '#6a6a9e'
    ctx.fillRect(centerX - 10, height - 70, 20, 15)

    // Draw lights
    lights.forEach(light => {
      const lightType = lightTypes.find(t => t.id === light.type)
      const isSelected = selectedLight === light.id

      // Light beam
      ctx.save()
      ctx.globalAlpha = 0.2 * (light.intensity / 100)
      ctx.beginPath()
      
      const beamAngle = 30
      const beamLength = 200
      const angleToSubject = Math.atan2(centerY - light.y, centerX - light.x)
      
      ctx.moveTo(light.x, light.y)
      ctx.lineTo(
        light.x + Math.cos(angleToSubject - beamAngle * Math.PI / 180) * beamLength,
        light.y + Math.sin(angleToSubject - beamAngle * Math.PI / 180) * beamLength
      )
      ctx.lineTo(
        light.x + Math.cos(angleToSubject + beamAngle * Math.PI / 180) * beamLength,
        light.y + Math.sin(angleToSubject + beamAngle * Math.PI / 180) * beamLength
      )
      ctx.closePath()
      
      const gradient = ctx.createRadialGradient(
        light.x, light.y, 0,
        light.x, light.y, beamLength
      )
      gradient.addColorStop(0, lightType?.color || '#ffffff')
      gradient.addColorStop(1, 'transparent')
      ctx.fillStyle = gradient
      ctx.fill()
      ctx.restore()

      // Light source
      ctx.beginPath()
      ctx.arc(light.x, light.y, isSelected ? 18 : 15, 0, Math.PI * 2)
      ctx.fillStyle = lightType?.color || '#ffffff'
      ctx.fill()
      
      if (isSelected) {
        ctx.strokeStyle = '#ffffff'
        ctx.lineWidth = 3
        ctx.stroke()
      }

      // Light type icon
      ctx.fillStyle = '#000000'
      ctx.font = 'bold 10px Arial'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(light.type.charAt(0).toUpperCase(), light.x, light.y)
    })

    // Labels
    ctx.fillStyle = '#ffffff'
    ctx.font = '12px Arial'
    ctx.textAlign = 'center'
    ctx.fillText('Субъект', centerX, centerY + 30)
    ctx.fillText('Камера', centerX, height - 25)
  }, [lights, selectedLight])

  // Update canvas when lights change
  useState(() => {
    const interval = setInterval(drawCanvas, 100)
    return () => clearInterval(interval)
  })

  const addLight = (type: Light['type']) => {
    const lightType = lightTypes.find(t => t.id === type)
    const newLight: Light = {
      id: Date.now().toString(),
      type,
      x: 100 + Math.random() * 200,
      y: 100 + Math.random() * 200,
      intensity: 80,
      angle: 45,
      modifier: 'none',
      color: lightType?.color || '#ffffff'
    }
    setLights([...lights, newLight])
    setSelectedLight(newLight.id)
  }

  const updateLight = (id: string, updates: Partial<Light>) => {
    setLights(lights.map(l => l.id === id ? { ...l, ...updates } : l))
  }

  const removeLight = (id: string) => {
    setLights(lights.filter(l => l.id !== id))
    if (selectedLight === id) setSelectedLight(null)
  }

  const clearLights = () => {
    setLights([])
    setSelectedLight(null)
  }

  const applyPreset = (presetId: string) => {
    const centerX = 400
    const centerY = 250
    const radius = 180

    const presetLights: Record<string, Light[]> = {
      rembrandt: [
        { id: '1', type: 'key', x: centerX - radius * 0.7, y: centerY - 40, intensity: 100, angle: 45, modifier: 'softbox', color: '#fbbf24' },
        { id: '2', type: 'fill', x: centerX + radius * 0.5, y: centerY + 30, intensity: 30, angle: 45, modifier: 'umbrella', color: '#60a5fa' },
      ],
      butterfly: [
        { id: '1', type: 'key', x: centerX, y: centerY - radius, intensity: 100, angle: 0, modifier: 'beauty-dish', color: '#fbbf24' },
        { id: '2', type: 'fill', x: centerX, y: centerY + radius * 0.5, intensity: 50, angle: 0, modifier: 'softbox', color: '#60a5fa' },
      ],
      split: [
        { id: '1', type: 'key', x: centerX - radius, y: centerY, intensity: 100, angle: 90, modifier: 'none', color: '#fbbf24' },
      ],
      loop: [
        { id: '1', type: 'key', x: centerX - radius * 0.6, y: centerY - 50, intensity: 90, angle: 45, modifier: 'softbox', color: '#fbbf24' },
        { id: '2', type: 'fill', x: centerX + radius * 0.4, y: centerY + 20, intensity: 40, angle: 45, modifier: 'umbrella', color: '#60a5fa' },
      ],
      broad: [
        { id: '1', type: 'key', x: centerX + radius * 0.7, y: centerY - 20, intensity: 90, angle: 45, modifier: 'softbox', color: '#fbbf24' },
      ],
      short: [
        { id: '1', type: 'key', x: centerX - radius * 0.7, y: centerY - 20, intensity: 90, angle: 45, modifier: 'softbox', color: '#fbbf24' },
      ],
      clamshell: [
        { id: '1', type: 'key', x: centerX, y: centerY - radius * 0.8, intensity: 80, angle: 0, modifier: 'beauty-dish', color: '#fbbf24' },
        { id: '2', type: 'fill', x: centerX, y: centerY + radius * 0.6, intensity: 60, angle: 0, modifier: 'softbox', color: '#60a5fa' },
      ],
      'high-key': [
        { id: '1', type: 'key', x: centerX - radius * 0.5, y: centerY - 30, intensity: 80, angle: 45, modifier: 'softbox', color: '#fbbf24' },
        { id: '2', type: 'fill', x: centerX + radius * 0.5, y: centerY - 30, intensity: 80, angle: 45, modifier: 'softbox', color: '#60a5fa' },
        { id: '3', type: 'background', x: centerX, y: 50, intensity: 100, angle: 0, modifier: 'none', color: '#34d399' },
      ],
    }

    setLights(presetLights[presetId] || [])
    toast.success(`Пресет "${presets.find(p => p.id === presetId)?.name}" применён`)
  }

  const exportImage = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const link = document.createElement('a')
    link.download = 'lighting-setup.png'
    link.href = canvas.toDataURL()
    link.click()
    toast.success('Схема экспортирована')
  }

  const exportJSON = () => {
    const data = JSON.stringify(lights, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const link = document.createElement('a')
    link.download = 'lighting-setup.json'
    link.href = URL.createObjectURL(blob)
    link.click()
    toast.success('JSON экспортирован')
  }

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    // Check if clicked on a light
    const clickedLight = lights.find(light => {
      const distance = Math.sqrt(Math.pow(light.x - x, 2) + Math.pow(light.y - y, 2))
      return distance < 20
    })

    if (clickedLight) {
      setSelectedLight(clickedLight.id)
      setDragging(clickedLight.id)
    } else {
      setSelectedLight(null)
    }
  }

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (!dragging) return

    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = Math.max(20, Math.min(canvas.width - 20, e.clientX - rect.left))
    const y = Math.max(20, Math.min(canvas.height - 20, e.clientY - rect.top))

    updateLight(dragging, { x, y })
  }

  const handleCanvasMouseUp = () => {
    setDragging(null)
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
              <Lightbulb className="h-6 w-6 text-pink-400" />
              Схемы освещения
            </h1>
          </div>
          <div className="flex gap-2">
            <Button onClick={clearLights} variant="outline" size="sm">
              <RotateCcw className="h-4 w-4 mr-2" />
              Сбросить
            </Button>
            <Button onClick={exportImage} variant="outline" size="sm" className="border-pink-500 text-pink-400">
              <Download className="h-4 w-4 mr-2" />
              PNG
            </Button>
            <Button onClick={exportJSON} variant="outline" size="sm" className="border-pink-500 text-pink-400">
              JSON
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Canvas */}
          <div className="lg:col-span-2">
            <Card className="card-cyber border-pink-500/30">
              <CardContent className="p-4">
                <canvas
                  ref={canvasRef}
                  width={800}
                  height={500}
                  className="w-full h-auto rounded-lg cursor-move"
                  onMouseDown={handleCanvasMouseDown}
                  onMouseMove={handleCanvasMouseMove}
                  onMouseUp={handleCanvasMouseUp}
                  onMouseLeave={handleCanvasMouseUp}
                />
              </CardContent>
            </Card>
          </div>

          {/* Controls */}
          <div className="space-y-4">
            {/* Presets */}
            <Card className="card-cyber border-pink-500/30">
              <CardContent className="p-4">
                <h3 className="font-display font-bold mb-3">Пресеты</h3>
                <div className="grid grid-cols-2 gap-2">
                  {presets.map(preset => (
                    <button
                      key={preset.id}
                      onClick={() => applyPreset(preset.id)}
                      className="p-2 rounded-lg border border-[var(--border)] hover:border-pink-500 transition-colors text-left"
                    >
                      <div className="font-medium text-sm">{preset.name}</div>
                      <div className="text-xs text-[var(--fg-muted)]">{preset.description}</div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Add Lights */}
            <Card className="card-cyber border-pink-500/30">
              <CardContent className="p-4">
                <h3 className="font-display font-bold mb-3">Добавить источник</h3>
                <div className="flex flex-wrap gap-2">
                  {lightTypes.map(type => (
                    <Button
                      key={type.id}
                      onClick={() => addLight(type.id as Light['type'])}
                      variant="outline"
                      size="sm"
                      className="border-[var(--border)]"
                    >
                      <span
                        className="w-3 h-3 rounded-full mr-2"
                        style={{ backgroundColor: type.color }}
                      />
                      {type.name}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Selected Light Properties */}
            {selectedLight && (
              <Card className="card-cyber border-pink-500/30">
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-bold">
                      {lights.find(l => l.id === selectedLight)?.type.toUpperCase()}
                    </h3>
                    <Button
                      onClick={() => removeLight(selectedLight)}
                      variant="destructive"
                      size="sm"
                    >
                      Удалить
                    </Button>
                  </div>
                  
                  <div>
                    <label className="text-sm text-[var(--fg-muted)]">Интенсивность</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={lights.find(l => l.id === selectedLight)?.intensity || 80}
                      onChange={(e) => updateLight(selectedLight, { intensity: parseInt(e.target.value) })}
                      className="w-full mt-1"
                    />
                  </div>

                  <div>
                    <label className="text-sm text-[var(--fg-muted)]">Модификатор</label>
                    <select
                      value={lights.find(l => l.id === selectedLight)?.modifier || 'none'}
                      onChange={(e) => updateLight(selectedLight, { modifier: e.target.value as Light['modifier'] })}
                      className="w-full mt-1 p-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)]"
                    >
                      {modifiers.map(mod => (
                        <option key={mod.id} value={mod.id}>{mod.name}</option>
                      ))}
                    </select>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Info */}
            <Card className="card-cyber border-pink-500/30">
              <CardContent className="p-4">
                <h3 className="font-display font-bold mb-2">Подсказки</h3>
                <ul className="text-sm text-[var(--fg-muted)] space-y-1">
                  <li>• Перетащите источники света мышью</li>
                  <li>• K = Key (основной)</li>
                  <li>• F = Fill (заполняющий)</li>
                  <li>• R = Rim (контровой)</li>
                  <li>• B = Background (фоновый)</li>
                  <li>• H = Hair (для волос)</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
