'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import {
  LayoutDashboard,
  FileText,
  FolderOpen,
  Tag,
  Image as ImageIcon,
  MessageCircle,
  Users,
  Menu as MenuIcon,
  Key,
  Settings,
  ChevronLeft,
  ChevronRight,
  Camera,
  ExternalLink,
  Home,
  Bell,
  User
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface NavItem {
  title: string
  href: string
  icon: React.ElementType
  badge?: number
  external?: boolean
}

const navGroups: { title: string; items: NavItem[] }[] = [
  {
    title: 'Основное',
    items: [
      { title: 'Дашборд', href: '/admin', icon: LayoutDashboard },
      { title: 'Посты', href: '/admin/posts', icon: FileText },
      { title: 'Категории', href: '/admin/categories', icon: FolderOpen },
      { title: 'Теги', href: '/admin/tags', icon: Tag },
      { title: 'Медиа', href: '/admin/media', icon: ImageIcon },
    ]
  },
  {
    title: 'Взаимодействие',
    items: [
      { title: 'Комментарии', href: '/admin/comments', icon: MessageCircle },
      { title: 'Подписчики', href: '/admin/subscribers', icon: Users },
    ]
  },
  {
    title: 'Администрирование',
    items: [
      { title: 'Пользователи', href: '/admin/users', icon: Users },
      { title: 'Коды доступа', href: '/admin/access-codes', icon: Key },
      { title: 'Меню', href: '/admin/menu', icon: MenuIcon },
      { title: 'Настройки', href: '/admin/settings', icon: Settings },
      { title: 'Профиль', href: '/admin/profile', icon: User },
    ]
  },
  {
    title: 'Сервисы',
    items: [
      { title: 'CRM Фотографа', href: '/services/crm', icon: Camera, external: false },
    ]
  }
]

export function AdminSidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  const isActive = (href: string) => {
    if (href === '/admin') {
      return pathname === '/admin'
    }
    return pathname.startsWith(href)
  }

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-screen bg-[var(--bg-secondary)] border-r border-[var(--border)] flex flex-col transition-all duration-300 z-40',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-[var(--border)]">
        {!collapsed && (
          <Link href="/admin" className="flex items-center gap-2">
            <div className="relative">
              <span className="font-display text-xl font-bold tracking-wider">
                <span className="text-[var(--accent)]">ArtNext</span>
                <span className="text-[var(--fg-muted)]">-CMS</span>
              </span>
              <div className="absolute -bottom-1 left-0 right-0 h-[2px] bg-gradient-to-r from-[var(--accent)] to-transparent" />
            </div>
          </Link>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2">
        {navGroups.map((group) => (
          <div key={group.title} className="mb-6">
            {!collapsed && (
              <h3 className="text-xs font-medium text-[var(--fg-muted)] uppercase tracking-wider mb-2 px-3">
                {group.title}
              </h3>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const active = isActive(item.href)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 group',
                      active
                        ? 'bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/30'
                        : 'text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--bg)]',
                      collapsed && 'justify-center px-2'
                    )}
                  >
                    <item.icon className={cn(
                      'h-5 w-5 flex-shrink-0',
                      active ? 'text-[var(--accent)]' : 'text-[var(--fg-muted)] group-hover:text-[var(--fg)]'
                    )} />
                    {!collapsed && (
                      <>
                        <span className="flex-1">{item.title}</span>
                        {item.badge && item.badge > 0 && (
                          <Badge className="bg-yellow-500 text-black text-xs h-5 min-w-5 flex items-center justify-center px-1">
                            {item.badge}
                          </Badge>
                        )}
                        {item.external && (
                          <ExternalLink className="h-3 w-3 opacity-50" />
                        )}
                      </>
                    )}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-[var(--border)]">
        <Link
          href="/"
          className={cn(
            'flex items-center gap-3 px-3 py-2 rounded-lg text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--bg)] transition-colors',
            collapsed && 'justify-center px-2'
          )}
        >
          <Home className="h-5 w-5" />
          {!collapsed && <span>На сайт</span>}
        </Link>
      </div>
    </aside>
  )
}
