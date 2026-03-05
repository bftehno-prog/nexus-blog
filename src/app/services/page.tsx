'use client'

import Link from 'next/link'
import {
  Palette,
  Camera,
  Users,
  PenTool,
  FileText,
  Sparkles,
  Image as ImageIcon,
  ArrowRight,
  Shield,
  Zap,
  User,
  FileStack,
  Globe,
  Heart,
  Code2
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface Service {
  title: string
  description: string
  href: string
  icon: React.ElementType
  color: string
  badge?: string
  badgeColor?: string
  status: 'active' | 'pro' | 'beta'
}

const services: Service[] = [
  {
    title: 'CodePen Editor',
    description: 'Онлайн-редактор HTML, CSS, JavaScript с живым превью',
    href: '/services/code-editor',
    icon: Code2,
    color: '#10b981',
    badge: 'NEW',
    badgeColor: '#10b981',
    status: 'active'
  },
  {
    title: 'PDF Инструменты',
    description: 'Объединение, разделение, сжатие PDF. Конвертация Office и изображений',
    href: '/services/pdf-tools',
    icon: FileStack,
    color: '#ef4444',
    badge: 'NEW',
    badgeColor: '#ef4444',
    status: 'active'
  },
  {
    title: 'Генератор Favicon',
    description: 'Создание favicon из текста или изображения для вашего сайта',
    href: '/services/favicon-generator',
    icon: Globe,
    color: '#06b6d4',
    badge: 'NEW',
    badgeColor: '#06b6d4',
    status: 'active'
  },
  {
    title: 'Генератор татуировок',
    description: 'AI-создание уникальных эскизов тату в различных стилях',
    href: '/services/tattoo-generator',
    icon: Heart,
    color: '#f43f5e',
    badge: 'AI',
    badgeColor: '#f43f5e',
    status: 'active'
  },
  {
    title: 'Генератор палитр',
    description: 'Извлечение цветов из кода и изображений, создание комплементарных палитр',
    href: '/services/palette',
    icon: Palette,
    color: '#00ff41',
    status: 'active'
  },
  {
    title: 'Фоторедактор PRO',
    description: 'Профессиональное редактирование, фильтры и эффекты для фотографий',
    href: '/services/photo-editor',
    icon: Camera,
    color: '#8b5cf6',
    badge: 'PRO',
    badgeColor: '#f59e0b',
    status: 'pro'
  },
  {
    title: 'CRM для фотографа',
    description: 'Управление клиентами, съёмками и платежами для фотографов',
    href: '/services/crm',
    icon: Users,
    color: '#06b6d4',
    badge: 'PRO',
    badgeColor: '#f59e0b',
    status: 'pro'
  },
  {
    title: 'Генератор логотипов',
    description: 'AI-генерация уникальных логотипов по описанию бренда',
    href: '/services/logo-generator',
    icon: PenTool,
    color: '#ec4899',
    badge: 'AI',
    badgeColor: '#ec4899',
    status: 'active'
  },
  {
    title: 'CV Генератор',
    description: 'Создание профессионального резюме в PDF формате',
    href: '/services/cv-generator',
    icon: FileText,
    color: '#22d3ee',
    badge: 'PRO',
    badgeColor: '#f59e0b',
    status: 'pro'
  },
  {
    title: 'Генератор аватарок',
    description: 'Создание уникальных AI-аватарок в различных стилях',
    href: '/services/avatar-generator',
    icon: User,
    color: '#f97316',
    badge: 'AI',
    badgeColor: '#f97316',
    status: 'active'
  },
  {
    title: 'Осветление фото',
    description: 'Настройка освещения и установка светового оборудования',
    href: '/services/lighting-setup',
    icon: Zap,
    color: '#fbbf24',
    status: 'beta'
  },
  {
    title: 'Отбеливание зубов',
    description: 'Профессиональное отбеливание зубов на фотографиях',
    href: '/services/teeth-whitening',
    icon: Shield,
    color: '#10b981',
    status: 'beta'
  },
]

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)] pt-20 pb-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="font-display text-4xl font-bold mb-4">
            <Sparkles className="h-10 w-10 inline-block mr-3 text-[var(--accent)]" />
            Сервисы
          </h1>
          <p className="text-[var(--fg-muted)] text-lg max-w-2xl mx-auto">
            Набор профессиональных инструментов для работы с изображениями, 
            управления проектами и AI-генерации контента
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map((service) => (
            <Link key={service.href} href={service.href} className="group">
              <Card className="card-cyber cursor-pointer hover:border-[var(--accent)] transition-all h-full">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${service.color}20` }}
                    >
                      <service.icon className="h-6 w-6" style={{ color: service.color }} />
                    </div>
                    {service.badge && (
                      <Badge
                        variant="outline"
                        className="text-xs"
                        style={{
                          borderColor: service.badgeColor || service.color,
                          color: service.badgeColor || service.color
                        }}
                      >
                        {service.badge}
                      </Badge>
                    )}
                  </div>
                  
                  <h3 className="font-display font-bold text-lg mb-2 group-hover:text-[var(--accent)] transition-colors">
                    {service.title}
                  </h3>
                  
                  <p className="text-sm text-[var(--fg-muted)] mb-4">
                    {service.description}
                  </p>
                  
                  <div className="flex items-center justify-between mt-auto pt-2 border-t border-[var(--border)]">
                    <Badge
                      variant="outline"
                      className={`text-xs ${
                        service.status === 'active'
                          ? 'border-green-500/50 text-green-400'
                          : service.status === 'pro'
                          ? 'border-yellow-500/50 text-yellow-400'
                          : 'border-blue-500/50 text-blue-400'
                      }`}
                    >
                      {service.status === 'active' ? 'Активен' : service.status === 'pro' ? 'PRO' : 'Бета'}
                    </Badge>
                    
                    <ArrowRight className="h-4 w-4 text-[var(--fg-muted)] group-hover:text-[var(--accent)] group-hover:translate-x-1 transition-all" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Info Section */}
        <Card className="card-cyber mt-8">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="w-16 h-16 rounded-lg bg-[var(--accent)]/10 flex items-center justify-center flex-shrink-0">
                <Sparkles className="h-8 w-8 text-[var(--accent)]" />
              </div>
              <div className="flex-1 text-center md:text-left">
                <h3 className="font-display font-bold text-lg mb-2">
                  AI-инструменты
                </h3>
                <p className="text-[var(--fg-muted)]">
                  Сервисы с меткой AI используют современные нейросети для генерации 
                  изображений и контента. Результаты могут отличаться в зависимости от запроса.
                </p>
              </div>
              <div className="flex gap-2">
                <Badge variant="outline" className="border-[var(--accent)] text-[var(--accent)]">
                  Без регистрации
                </Badge>
                <Badge variant="outline" className="border-[var(--border)]">
                  Бесплатно
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Back Link */}
        <div className="mt-8 text-center">
          <Link href="/">
            <Button variant="ghost" className="text-[var(--fg-muted)]">
              ← На главную
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
