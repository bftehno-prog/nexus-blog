'use client'

import { useState } from 'react'
import { User, ArrowLeft, Download, Loader2, Sparkles, RefreshCw } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import Link from 'next/link'

const styles = [
  { id: 'anime', name: 'Аниме', description: 'Яркий аниме-стиль' },
  { id: 'realistic', name: 'Реалистичный', description: 'Фотореалистичный портрет' },
  { id: 'cartoon', name: 'Мультяшный', description: 'Забавный мультяшный стиль' },
  { id: 'pixel', name: 'Пиксельный', description: 'Ретро пиксель-арт' },
  { id: 'cyberpunk', name: 'Киберпанк', description: 'Футуристичный неон' },
  { id: 'minimal', name: 'Минимализм', description: 'Простой и элегантный' },
]

const moods = [
  { id: 'happy', name: '😊 Весёлый' },
  { id: 'serious', name: '😐 Серьёзный' },
  { id: 'mysterious', name: '🎭 Загадочный' },
  { id: 'confident', name: '😎 Уверенный' },
  { id: 'friendly', name: '🤗 Дружелюбный' },
]

export default function AvatarGeneratorPage() {
  const [loading, setLoading] = useState(false)
  const [description, setDescription] = useState('')
  const [selectedStyle, setSelectedStyle] = useState('realistic')
  const [selectedMood, setSelectedMood] = useState('friendly')
  const [generatedAvatar, setGeneratedAvatar] = useState<string | null>(null)
  const [avatarHistory, setAvatarHistory] = useState<string[]>([])

  const handleGenerate = async () => {
    if (!description.trim()) {
      toast.error('Опишите желаемый аватар')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/avatar/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description,
          style: selectedStyle,
          mood: selectedMood
        })
      })

      if (!response.ok) {
        throw new Error('Ошибка генерации')
      }

      const data = await response.json()
      
      if (data.image) {
        setGeneratedAvatar(data.image)
        setAvatarHistory(prev => [data.image, ...prev.slice(0, 5)])
        toast.success('Аватар сгенерирован!')
      } else {
        throw new Error('Нет изображения')
      }
    } catch (error) {
      console.error(error)
      toast.error('Ошибка при генерации аватара')
    } finally {
      setLoading(false)
    }
  }

  const downloadAvatar = (imageData?: string) => {
    const image = imageData || generatedAvatar
    if (!image) return
    
    const link = document.createElement('a')
    link.href = `data:image/png;base64,${image}`
    link.download = `avatar_${Date.now()}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const randomDescription = () => {
    const descriptions = [
      'Молодой человек с голубыми глазами и тёмными волосами',
      'Девушка с рыжими волосами и веснушками',
      'Мужчина с бородой и очками в роговой оправе',
      'Женщина с длинными чёрными волосами и азиатскими чертами',
      'Парень с пирсингом и цветными волосами',
      'Девушка с косами и ярким макияжем',
    ]
    setDescription(descriptions[Math.floor(Math.random() * descriptions.length)])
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
              <User className="h-6 w-6 text-orange-400" />
              Генератор аватарок
            </h1>
          </div>
          <Badge className="bg-orange-500/20 text-orange-400 border border-orange-500/30">
            AI Powered
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Settings */}
          <Card className="card-cyber border-orange-500/30">
            <CardContent className="p-6 space-y-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Описание аватара</Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={randomDescription}
                    className="text-orange-400 h-7"
                  >
                    <RefreshCw className="h-3 w-3 mr-1" />
                    Случайный
                  </Button>
                </div>
                <Input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Опишите внешность: цвет волос, глаз, стиль..."
                  className="border-orange-500/30 focus:border-orange-500"
                />
              </div>

              <div>
                <Label className="mb-3 block">Стиль аватара</Label>
                <div className="grid grid-cols-2 gap-2">
                  {styles.map((style) => (
                    <button
                      key={style.id}
                      onClick={() => setSelectedStyle(style.id)}
                      className={`p-3 rounded-lg border transition-colors text-left ${
                        selectedStyle === style.id
                          ? 'border-orange-500 bg-orange-500/10'
                          : 'border-[var(--border)] hover:border-orange-500/50'
                      }`}
                    >
                      <span className={`text-sm font-medium ${selectedStyle === style.id ? 'text-orange-400' : ''}`}>
                        {style.name}
                      </span>
                      <p className="text-xs text-[var(--fg-muted)] mt-0.5">{style.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="mb-3 block">Настроение</Label>
                <div className="flex flex-wrap gap-2">
                  {moods.map((mood) => (
                    <button
                      key={mood.id}
                      onClick={() => setSelectedMood(mood.id)}
                      className={`px-3 py-1.5 rounded-full border text-sm transition-colors ${
                        selectedMood === mood.id
                          ? 'border-orange-500 bg-orange-500/10 text-orange-400'
                          : 'border-[var(--border)] hover:border-orange-500/50'
                      }`}
                    >
                      {mood.name}
                    </button>
                  ))}
                </div>
              </div>

              <Button
                onClick={handleGenerate}
                disabled={loading || !description.trim()}
                className="w-full bg-orange-500 hover:bg-orange-600 text-black py-6"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                    Генерация...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5 mr-2" />
                    Сгенерировать аватар
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Preview */}
          <div className="space-y-6">
            <Card className="card-cyber border-orange-500/30">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display font-bold">Результат</h3>
                  {generatedAvatar && (
                    <Button
                      onClick={() => downloadAvatar()}
                      variant="outline"
                      size="sm"
                      className="border-orange-500 text-orange-400"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Скачать
                    </Button>
                  )}
                </div>
                
                <div className="aspect-square rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] flex items-center justify-center overflow-hidden">
                  {loading ? (
                    <div className="text-center">
                      <Loader2 className="h-12 w-12 animate-spin mx-auto text-orange-400 mb-4" />
                      <p className="text-[var(--fg-muted)]">AI создаёт аватар...</p>
                    </div>
                  ) : generatedAvatar ? (
                    <img
                      src={`data:image/png;base64,${generatedAvatar}`}
                      alt="Generated Avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-8">
                      <User className="h-16 w-16 mx-auto text-[var(--fg-muted)] opacity-30 mb-4" />
                      <p className="text-[var(--fg-muted)]">
                        Опишите желаемый аватар и нажмите "Сгенерировать"
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* History */}
            {avatarHistory.length > 0 && (
              <Card className="card-cyber border-orange-500/30">
                <CardContent className="p-4">
                  <h4 className="font-display font-bold text-sm mb-3">История генераций</h4>
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {avatarHistory.map((avatar, index) => (
                      <button
                        key={index}
                        onClick={() => setGeneratedAvatar(avatar)}
                        className="w-16 h-16 rounded-lg overflow-hidden border-2 border-transparent hover:border-orange-500 transition-colors flex-shrink-0"
                      >
                        <img
                          src={`data:image/png;base64,${avatar}`}
                          alt={`Avatar ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Tips */}
        <Card className="card-cyber mt-6">
          <CardContent className="p-6">
            <h3 className="font-display font-bold mb-4">💡 Советы для лучших результатов</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
                <p className="font-medium text-orange-400 mb-1">Будьте конкретны</p>
                <p className="text-[var(--fg-muted)]">Опишите цвет волос, глаз, стиль одежды, аксессуары</p>
              </div>
              <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
                <p className="font-medium text-orange-400 mb-1">Выберите стиль</p>
                <p className="text-[var(--fg-muted)]">Разные стили дают совершенно разные результаты</p>
              </div>
              <div className="p-3 rounded-lg bg-[var(--bg-secondary)]">
                <p className="font-medium text-orange-400 mb-1">Экспериментируйте</p>
                <p className="text-[var(--fg-muted)]">Попробуйте разные комбинации настроений и стилей</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
