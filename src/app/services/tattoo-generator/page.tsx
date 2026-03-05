'use client'

import { useState } from 'react'
import {
  ArrowLeft,
  Download,
  Loader2,
  Sparkles,
  RefreshCw,
  Palette,
  PenTool,
  Heart,
  Ghost,
  Flame,
  Flower2,
  Moon,
  Star,
  Mountain,
  Zap,
  Cross,
  Feather,
  Bird,
  CircleDot,
  Dice5,
  Skull,
  Crown,
  Cat
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import Link from 'next/link'

const tattooStyles = [
  { id: 'traditional', name: 'Традиционный', description: 'Классический стиль с жирными линиями', icon: CircleDot },
  { id: 'realistic', name: 'Реалистичный', description: 'Детальное изображение, как фото', icon: Palette },
  { id: 'minimalist', name: 'Минимализм', description: 'Простые линии и формы', icon: PenTool },
  { id: 'geometric', name: 'Геометрический', description: 'Симметрия и геометрия', icon: Star },
  { id: 'watercolor', name: 'Акварель', description: 'Яркие цвета и разводы', icon: Palette },
  { id: 'tribal', name: 'Племенной', description: 'Древние орнаменты', icon: Mountain },
  { id: 'japanese', name: 'Японский', description: 'Кои, драконы, цветы', icon: Cat },
  { id: 'dotwork', name: 'Дотворк', description: 'Точки и штриховка', icon: Dice5 },
  { id: 'neotraditional', name: 'Неотрад', description: 'Современная классика', icon: Heart },
  { id: 'blackwork', name: 'Блэкворк', description: 'Чёрно-белый стиль', icon: Ghost },
]

const tattooSubjects = [
  { id: 'skull', name: 'Череп', icon: Ghost },
  { id: 'dragon', name: 'Дракон', icon: Crown },
  { id: 'rose', name: 'Роза', icon: Flower2 },
  { id: 'heart', name: 'Сердце', icon: Heart },
  { id: 'moon', name: 'Луна', icon: Moon },
  { id: 'star', name: 'Звезда', icon: Star },
  { id: 'mountain', name: 'Горы', icon: Mountain },
  { id: 'flame', name: 'Огонь', icon: Flame },
  { id: 'lightning', name: 'Молния', icon: Zap },
  { id: 'cross', name: 'Крест', icon: Cross },
  { id: 'feather', name: 'Перо', icon: Feather },
  { id: 'bird', name: 'Птица', icon: Bird },
]

const bodyParts = [
  'Рука', 'Предплечье', 'Плечо', 'Спина', 'Грудь', 
  'Нога', 'Лодыжка', 'Шея', 'Запястье', 'Кисть'
]

const colorSchemes = [
  { id: 'black', name: 'Чёрно-белый', colors: ['#000000', '#ffffff'] },
  { id: 'colorful', name: 'Цветной', colors: ['#ef4444', '#22c55e', '#3b82f6', '#eab308'] },
  { id: 'red', name: 'Красный акцент', colors: ['#000000', '#ef4444'] },
  { id: 'blue', name: 'Синий акцент', colors: ['#000000', '#3b82f6'] },
  { id: 'green', name: 'Зелёный акцент', colors: ['#000000', '#22c55e'] },
]

export default function TattooGeneratorPage() {
  const [loading, setLoading] = useState(false)
  const [customDescription, setCustomDescription] = useState('')
  const [selectedStyle, setSelectedStyle] = useState('realistic')
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([])
  const [selectedBodyPart, setSelectedBodyPart] = useState('Предплечье')
  const [selectedColors, setSelectedColors] = useState('black')
  const [generatedTattoos, setGeneratedTattoos] = useState<string[]>([])
  const [activeTattoo, setActiveTattoo] = useState<string | null>(null)

  const toggleSubject = (id: string) => {
    setSelectedSubjects(prev => 
      prev.includes(id) 
        ? prev.filter(s => s !== id)
        : prev.length < 3 
          ? [...prev, id]
          : prev
    )
  }

  const generatePrompt = () => {
    const style = tattooStyles.find(s => s.id === selectedStyle)?.name || 'Реалистичный'
    const subjects = selectedSubjects
      .map(id => tattooSubjects.find(s => s.id === id)?.name)
      .filter(Boolean)
      .join(', ')
    
    const colorDesc = colorSchemes.find(c => c.id === selectedColors)?.name || 'Чёрно-белый'
    
    let prompt = 'Tattoo design sketch, '
    
    if (customDescription) {
      prompt += customDescription
    } else if (subjects) {
      prompt += `${subjects} `
    } else {
      prompt += 'artistic design '
    }
    
    prompt += `in ${style} style`
    prompt += `, ${colorDesc.toLowerCase()} color scheme`
    prompt += `, professional tattoo art, clean lines, detailed shading, suitable for ${selectedBodyPart.toLowerCase()}`
    prompt += ', high quality, studio design'
    
    return prompt
  }

  const handleGenerate = async () => {
    if (!customDescription && selectedSubjects.length === 0) {
      toast.error('Выберите тему или введите описание')
      return
    }

    setLoading(true)

    try {
      const prompt = generatePrompt()
      
      const response = await fetch('/api/tattoo/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
      })

      if (!response.ok) {
        throw new Error('Ошибка генерации')
      }

      const data = await response.json()
      
      if (data.image) {
        setGeneratedTattoos(prev => [data.image, ...prev.slice(0, 7)])
        setActiveTattoo(data.image)
        toast.success('Эскиз создан!')
      } else {
        throw new Error('Нет изображения')
      }
    } catch (error) {
      console.error(error)
      toast.error('Ошибка при генерации эскиза')
    } finally {
      setLoading(false)
    }
  }

  const downloadTattoo = (imageData?: string) => {
    const image = imageData || activeTattoo
    if (!image) return
    
    const link = document.createElement('a')
    link.href = `data:image/svg+xml;base64,${image}`
    link.download = `tattoo_sketch_${Date.now()}.svg`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const randomSelection = () => {
    const randomSubjects = [...tattooSubjects]
      .sort(() => Math.random() - 0.5)
      .slice(0, Math.floor(Math.random() * 2) + 1)
      .map(s => s.id)
    
    const randomStyle = tattooStyles[Math.floor(Math.random() * tattooStyles.length)].id
    const randomColors = colorSchemes[Math.floor(Math.random() * colorSchemes.length)].id
    const randomBody = bodyParts[Math.floor(Math.random() * bodyParts.length)]
    
    setSelectedSubjects(randomSubjects)
    setSelectedStyle(randomStyle)
    setSelectedColors(randomColors)
    setSelectedBodyPart(randomBody)
    setCustomDescription('')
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
              <PenTool className="h-6 w-6 text-rose-400" />
              Генератор татуировок
            </h1>
          </div>
          <Badge className="bg-rose-500/20 text-rose-400 border border-rose-500/30">
            AI Powered
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Settings */}
          <div className="lg:col-span-2 space-y-6">
            {/* Custom Description */}
            <Card className="card-cyber border-rose-500/30">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <Label>Описание татуировки</Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={randomSelection}
                    className="text-rose-400 h-7"
                  >
                    <RefreshCw className="h-3 w-3 mr-1" />
                    Случайный
                  </Button>
                </div>
                <Input
                  value={customDescription}
                  onChange={(e) => setCustomDescription(e.target.value)}
                  placeholder="Например: Волк в лесу, звёзды над горами..."
                  className="border-rose-500/30 focus:border-rose-500"
                />
                <p className="text-xs text-[var(--fg-muted)] mt-2">
                  Опишите идею татуировки своими словами или выберите темы ниже
                </p>
              </CardContent>
            </Card>

            {/* Style Selection */}
            <Card className="card-cyber border-rose-500/30">
              <CardContent className="p-6">
                <Label className="mb-3 block">Стиль татуировки</Label>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                  {tattooStyles.map((style) => (
                    <button
                      key={style.id}
                      onClick={() => setSelectedStyle(style.id)}
                      className={`p-3 rounded-lg border transition-colors text-left ${
                        selectedStyle === style.id
                          ? 'border-rose-500 bg-rose-500/10'
                          : 'border-[var(--border)] hover:border-rose-500/50'
                      }`}
                    >
                      <style.icon className={`h-4 w-4 mb-1 ${selectedStyle === style.id ? 'text-rose-400' : ''}`} />
                      <p className={`text-sm font-medium ${selectedStyle === style.id ? 'text-rose-400' : ''}`}>
                        {style.name}
                      </p>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Subject Selection */}
            <Card className="card-cyber border-rose-500/30">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <Label>Темы (до 3)</Label>
                  {selectedSubjects.length > 0 && (
                    <Badge variant="outline" className="border-rose-500/50 text-rose-400">
                      {selectedSubjects.length}/3
                    </Badge>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {tattooSubjects.map((subject) => (
                    <button
                      key={subject.id}
                      onClick={() => toggleSubject(subject.id)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border transition-colors ${
                        selectedSubjects.includes(subject.id)
                          ? 'border-rose-500 bg-rose-500/10 text-rose-400'
                          : 'border-[var(--border)] hover:border-rose-500/50'
                      }`}
                    >
                      <subject.icon className="h-4 w-4" />
                      <span className="text-sm">{subject.name}</span>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Body Part & Colors */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="card-cyber border-rose-500/30">
                <CardContent className="p-6">
                  <Label className="mb-3 block">Часть тела</Label>
                  <div className="flex flex-wrap gap-2">
                    {bodyParts.map((part) => (
                      <button
                        key={part}
                        onClick={() => setSelectedBodyPart(part)}
                        className={`px-3 py-1.5 rounded-full border text-sm transition-colors ${
                          selectedBodyPart === part
                            ? 'border-rose-500 bg-rose-500/10 text-rose-400'
                            : 'border-[var(--border)] hover:border-rose-500/50'
                        }`}
                      >
                        {part}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="card-cyber border-rose-500/30">
                <CardContent className="p-6">
                  <Label className="mb-3 block">Цветовая схема</Label>
                  <div className="space-y-2">
                    {colorSchemes.map((scheme) => (
                      <button
                        key={scheme.id}
                        onClick={() => setSelectedColors(scheme.id)}
                        className={`w-full flex items-center justify-between p-2 rounded-lg border transition-colors ${
                          selectedColors === scheme.id
                            ? 'border-rose-500 bg-rose-500/10'
                            : 'border-[var(--border)] hover:border-rose-500/50'
                        }`}
                      >
                        <span className={`text-sm ${selectedColors === scheme.id ? 'text-rose-400' : ''}`}>
                          {scheme.name}
                        </span>
                        <div className="flex gap-1">
                          {scheme.colors.map((color, i) => (
                            <div
                              key={i}
                              className="w-5 h-5 rounded-full border border-white/20"
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Generate Button */}
            <Button
              onClick={handleGenerate}
              disabled={loading || (!customDescription && selectedSubjects.length === 0)}
              className="w-full bg-rose-500 hover:bg-rose-600 text-white py-6 text-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  Создание эскиза...
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5 mr-2" />
                  Создать эскиз
                </>
              )}
            </Button>
          </div>

          {/* Preview */}
          <div className="space-y-6">
            {/* Main Preview */}
            <Card className="card-cyber border-rose-500/30">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display font-bold">Результат</h3>
                  {activeTattoo && (
                    <Button
                      onClick={() => downloadTattoo()}
                      variant="outline"
                      size="sm"
                      className="border-rose-500 text-rose-400"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Скачать
                    </Button>
                  )}
                </div>
                
                <div className="aspect-square rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] flex items-center justify-center overflow-hidden">
                  {loading ? (
                    <div className="text-center">
                      <Loader2 className="h-12 w-12 animate-spin mx-auto text-rose-400 mb-4" />
                      <p className="text-[var(--fg-muted)]">AI создаёт эскиз...</p>
                    </div>
                  ) : activeTattoo ? (
                    <img
                      src={`data:image/svg+xml;base64,${activeTattoo}`}
                      alt="Generated Tattoo"
                      className="w-full h-full object-contain p-4"
                    />
                  ) : (
                    <div className="text-center p-8">
                      <PenTool className="h-16 w-16 mx-auto text-[var(--fg-muted)] opacity-30 mb-4" />
                      <p className="text-[var(--fg-muted)]">
                        Выберите стиль, тему и нажмите "Создать эскиз"
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* History */}
            {generatedTattoos.length > 1 && (
              <Card className="card-cyber border-rose-500/30">
                <CardContent className="p-4">
                  <h4 className="font-display font-bold text-sm mb-3">История генераций</h4>
                  <div className="grid grid-cols-4 gap-2">
                    {generatedTattoos.map((tattoo, index) => (
                      <button
                        key={index}
                        onClick={() => setActiveTattoo(tattoo)}
                        className={`aspect-square rounded-lg overflow-hidden border-2 transition-colors ${
                          activeTattoo === tattoo 
                            ? 'border-rose-500' 
                            : 'border-transparent hover:border-rose-500/50'
                        }`}
                      >
                        <img
                          src={`data:image/svg+xml;base64,${tattoo}`}
                          alt={`Tattoo ${index + 1}`}
                          className="w-full h-full object-contain bg-[var(--bg-secondary)] p-1"
                        />
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Prompt Preview */}
            {(customDescription || selectedSubjects.length > 0) && (
              <Card className="card-cyber border-rose-500/30">
                <CardContent className="p-4">
                  <h4 className="font-display font-bold text-sm mb-2">Промпт</h4>
                  <p className="text-xs text-[var(--fg-muted)] bg-[var(--bg-secondary)] p-3 rounded-lg">
                    {generatePrompt()}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Tips */}
        <Card className="card-cyber mt-6">
          <CardContent className="p-6">
            <h3 className="font-display font-bold mb-4">💡 Советы для идеальной татуировки</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
              <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
                <p className="font-medium text-rose-400 mb-1">Ключевые слова</p>
                <p className="text-[var(--fg-muted)]">Используйте: dragon, rose, skull, heart, flower, koi</p>
              </div>
              <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
                <p className="font-medium text-rose-400 mb-1">Стили</p>
                <p className="text-[var(--fg-muted)]">geometric, minimal, tribal, dotwork, japanese, colorful</p>
              </div>
              <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
                <p className="font-medium text-rose-400 mb-1">Комбинируйте</p>
                <p className="text-[var(--fg-muted)]">"rose geometric" = роза в геометрическом стиле</p>
              </div>
              <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
                <p className="font-medium text-rose-400 mb-1">Результат</p>
                <p className="text-[var(--fg-muted)]">Скачайте SVG и покажите мастеру для доработки</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
