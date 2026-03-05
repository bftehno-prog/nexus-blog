'use client'

import Link from 'next/link'
import {
  Plus,
  FileText,
  Image as ImageIcon,
  Tag,
  FolderOpen,
  Users,
  Send,
  Settings,
  Sparkles
} from 'lucide-react'
import { Button } from '@/components/ui/button'

interface QuickAction {
  icon: React.ElementType
  label: string
  href: string
  color: string
  description?: string
}

const quickActions: QuickAction[] = [
  {
    icon: Plus,
    label: 'Новый пост',
    href: '/admin/posts/new',
    color: '#00ff41',
    description: 'Создать статью'
  },
  {
    icon: ImageIcon,
    label: 'Загрузить',
    href: '/admin/media',
    color: '#8b5cf6',
    description: 'Медиафайлы'
  },
  {
    icon: Tag,
    label: 'Тег',
    href: '/admin/tags',
    color: '#f59e0b',
    description: 'Управление'
  },
  {
    icon: FolderOpen,
    label: 'Категория',
    href: '/admin/categories',
    color: '#06b6d4',
    description: 'Структура'
  },
  {
    icon: Users,
    label: 'Подписчики',
    href: '/admin/subscribers',
    color: '#ec4899',
    description: 'Рассылка'
  },
  {
    icon: Settings,
    label: 'Настройки',
    href: '/admin/settings',
    color: '#6b7280',
    description: 'Сайт'
  },
]

export function QuickActions() {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
      {quickActions.map((action) => (
        <Link
          key={action.href}
          href={action.href}
          className="group flex flex-col items-center gap-2 p-3 rounded-lg border border-[var(--border)] bg-[var(--card)] hover:border-[var(--accent)] hover:bg-[var(--accent)]/5 transition-all"
        >
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center transition-transform group-hover:scale-110"
            style={{ backgroundColor: `${action.color}20` }}
          >
            <action.icon className="h-5 w-5" style={{ color: action.color }} />
          </div>
          <span className="text-xs font-medium text-center">{action.label}</span>
        </Link>
      ))}
    </div>
  )
}
