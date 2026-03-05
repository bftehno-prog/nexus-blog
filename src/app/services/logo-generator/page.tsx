'use client'

import { useState } from 'react'
import { PenTool, ArrowLeft, Download, Loader2, Sparkles } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import Link from 'next/link'

const styles = [
  { id: 'minimal', name: 'Минимализм' },
  { id: 'modern', name: 'Современный' },
  { id: 'vintage', name: 'Винтаж' },
  { id: 'playful', name: 'Игривый' },
  { id: 'professional', name: 'Профессиональный' },
  { id: 'creative', name: 'Креативный' },
]

const colorSchemes = [
  { id: 'mono', name: 'Монохром' },
  { id: 'warm', name: 'Тёплые тона' },
  { id: 'cool', name: 'Холодные тона' },
  { id: 'vibrant', name: 'Яркий' },
  { id: 'earth', name: 'Природный' },
]

export default function LogoGeneratorPage() {
  const [loading, setLoading] = useState(false)
  const [brandName, setBrandName] = useState('')
  const [industry, setIndustry] = useState('')
  const [selectedStyle, setSelectedStyle] = useState('modern')
  const [selectedColor, setSelectedColor] = useState('mono')
  const [additionalInfo, setAdditionalInfo] = useState('')
  const [generatedLogo, setGeneratedLogo] = useState<string | null>(null)

  const handleGenerate = async () => {
    if (!brandName.trim()) {
      toast.error('Введите название бренда')
      return
    }

    setLoading(true)
    setGeneratedLogo(null)

    try {
      const response = await fetch('/api/logo/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brandName,
          industry,
          style: selectedStyle,
          colorScheme: selectedColor,
          additionalInfo
        })
      })

      if (!response.ok) {
        throw new Error('Ошибка генерации')
      }

      const data = await response.json()
      
      if (data.image) {
        setGeneratedLogo(data.image)
        toast.success('Логотип сгенерирован!')
      } else {
        throw new Error('Нет изображения')
      }
    } catch (error) {
      console.error(error)
      toast.error('Ошибка при генерации логотипа')
    } finally {
      setLoading(false)
    }
  }

  const downloadLogo = () => {
    if (!generatedLogo) return
    
    const link = document.createElement('a')
    link.href = `data:image/png;base64,${generatedLogo}`
    link.download = `logo_${brandName.replace(/\s+/g, '_')}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] pt-20 pb-8">
      <div className="container mx-auto px-4 max-w-4xl">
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
              <PenTool className="h-6 w-6 text-pink-400" />
              Генератор логотипов
            </h1>
          </div>
          <Badge variant="outline" className="border-pink-500 text-pink-400">
            AI
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Settings */}
          <Card className="card-cyber border-pink-500/30">
            <CardContent className="p-6 space-y-6">
              <div>
                <Label>Название бренда *</Label>
                <Input
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="TechVision"
                  className="mt-2"
                />
              </div>

              <div>
                <Label>Индустрия / Сфера деятельности</Label>
                <Input
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  placeholder="IT, Фотография, Дизайн..."
                  className="mt-2"
                />
              </div>

              <div>
                <Label>Стиль логотипа</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {styles.map((style) => (
                    <button
                      key={style.id}
                      onClick={() => setSelectedStyle(style.id)}
                      className={`p-3 rounded-lg border transition-colors text-sm ${
                        selectedStyle === style.id
                          ? 'border-pink-500 bg-pink-500/10 text-pink-400'
                          : 'border-[var(--border)] hover:border-pink-500/50'
                      }`}
                    >
                      {style.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label>Цветовая схема</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {colorSchemes.map((color) => (
                    <button
                      key={color.id}
                      onClick={() => setSelectedColor(color.id)}
                      className={`p-3 rounded-lg border transition-colors text-sm ${
                        selectedColor === color.id
                          ? 'border-pink-500 bg-pink-500/10 text-pink-400'
                          : 'border-[var(--border)] hover:border-pink-500/50'
                      }`}
                    >
                      {color.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label>Дополнительные пожелания</Label>
                <Input
                  value={additionalInfo}
                  onChange={(e) => setAdditionalInfo(e.target.value)}
                  placeholder="Геометрический, с иконкой камеры..."
                  className="mt-2"
                />
              </div>

              <Button
                onClick={handleGenerate}
                disabled={loading || !brandName.trim()}
                className="w-full bg-pink-500 hover:bg-pink-600 text-black"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Генерация...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Сгенерировать логотип
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Preview */}
          <Card className="card-cyber border-pink-500/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-bold">Результат</h3>
                {generatedLogo && (
                  <Button
                    onClick={downloadLogo}
                    variant="outline"
                    size="sm"
                    className="border-pink-500 text-pink-400"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Скачать
                  </Button>
                )}
              </div>
              
              <div className="aspect-square rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] flex items-center justify-center overflow-hidden">
                {loading ? (
                  <div className="text-center">
                    <Loader2 className="h-12 w-12 animate-spin mx-auto text-pink-400 mb-4" />
                    <p className="text-[var(--fg-muted)]">AI создаёт логотип...</p>
                  </div>
                ) : generatedLogo ? (
                  <img
                    src={`data:image/png;base64,${generatedLogo}`}
                    alt="Generated Logo"
                    className="max-w-full max-h-full object-contain"
                  />
                ) : (
                  <div className="text-center p-8">
                    <PenTool className="h-16 w-16 mx-auto text-[var(--fg-muted)] opacity-30 mb-4" />
                    <p className="text-[var(--fg-muted)]">
                      Введите название бренда и нажмите "Сгенерировать"
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
