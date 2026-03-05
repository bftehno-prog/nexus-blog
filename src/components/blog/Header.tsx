'use client'

import Link from 'next/link'
import { useState, useSyncExternalStore, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Menu, X, Sun, Moon, Bookmark, Zap, ZapOff } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { Navigation } from './Navigation'
import { useEnergySaver } from '@/lib/energy-saver'
import { UserButton } from '@/components/auth/UserButton'

// Helper to safely get initial snapshot for SSR
const emptySubscribe = () => () => {}

interface MenuItem {
  id: string
  label: string
  url: string
  description: string | null
  imageUrl: string | null
  icon: string | null
  order: number
  isVisible: boolean
  openInNewTab: boolean
  parentId: string | null
  children: MenuItem[]
}

interface HeaderProps {
  siteName: string
  categories: Array<{ id: string; name: string; slug: string }>
  menuItems?: MenuItem[]
}

// Simple clock component
function Clock() {
  const [time, setTime] = useState<string>('')

  // Use useSyncExternalStore for SSR-safe initial value
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      setTime(now.toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }))
    }

    updateTime()
    const interval = setInterval(updateTime, 1000)
    return () => clearInterval(interval)
  }, [])

  if (!mounted) {
    return <span className="opacity-50 text-xs font-mono">--:--:--</span>
  }

  return (
    <span className="opacity-50 text-xs font-mono tracking-wider">
      {time}
    </span>
  )
}

// Default menu items when none are configured
const defaultMenuItems: MenuItem[] = [
  {
    id: 'home',
    label: 'Главная',
    url: '/',
    description: null,
    imageUrl: null,
    icon: null,
    order: 0,
    isVisible: true,
    openInNewTab: false,
    parentId: null,
    children: []
  },
  {
    id: 'services',
    label: 'Сервисы',
    url: '/services',
    description: null,
    imageUrl: null,
    icon: null,
    order: 1,
    isVisible: true,
    openInNewTab: false,
    parentId: null,
    children: []
  },
  {
    id: 'blog',
    label: 'Блог',
    url: '/admin',
    description: null,
    imageUrl: null,
    icon: null,
    order: 2,
    isVisible: true,
    openInNewTab: false,
    parentId: null,
    children: []
  },
  {
    id: 'categories',
    label: 'Категории',
    url: '/admin/categories',
    description: null,
    imageUrl: null,
    icon: null,
    order: 3,
    isVisible: true,
    openInNewTab: false,
    parentId: null,
    children: []
  },
  {
    id: 'admin',
    label: 'Админ',
    url: '/admin',
    description: null,
    imageUrl: null,
    icon: null,
    order: 4,
    isVisible: true,
    openInNewTab: false,
    parentId: null,
    children: []
  }
]

// Mobile Menu Component
function MobileMenuOverlay({
  items,
  isOpen,
  onClose
}: {
  items: MenuItem[]
  isOpen: boolean
  onClose: () => void
}) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[9999] md:hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Menu Panel */}
      <div className="absolute top-20 left-0 right-0 bg-[var(--bg)] border-b border-[var(--border)] shadow-2xl">
        <nav className="max-w-7xl mx-auto px-4 py-6 flex flex-col gap-2">
          {items
            .filter(item => item.isVisible)
            .sort((a, b) => a.order - b.order)
            .map(item => (
              <Link
                key={item.id}
                href={item.url}
                onClick={onClose}
                className="block px-4 py-3 text-[var(--fg)] hover:text-[var(--accent)] hover:bg-[var(--accent-glow)] rounded transition-colors text-lg font-medium"
              >
                {item.label}
              </Link>
            ))}
        </nav>
      </div>
    </div>
  )
}

export function Header({ siteName, categories, menuItems }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { theme, setTheme, resolvedTheme } = useTheme()
  const { isEnergySaver, toggleEnergySaver } = useEnergySaver()

  // Safe way to check if we're on client without triggering lint warning
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
  }

  const isDark = resolvedTheme === 'dark' || !isClient

  // Use provided menu items or defaults
  const items = menuItems && menuItems.length > 0 ? menuItems : defaultMenuItems

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-[var(--bg)] border-b border-[var(--border)] backdrop-blur-sm h-20">
        <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
          <Link href="/" className="flex items-center gap-1 font-display text-lg font-bold tracking-wider">
            <span className="text-[var(--accent)]">{siteName.split(' ')[0] || siteName}</span>
            <span className="opacity-50">{'//'}</span>
            <Clock />
          </Link>

          {/* Desktop Navigation */}
          <Navigation items={items} />

          <div className="flex items-center gap-3">
            {/* Favorites Link */}
            <Link
              href="/favorites"
              className="relative flex items-center justify-center p-2 text-[var(--fg-muted)] hover:text-[var(--accent)] transition-all duration-300 group"
              aria-label="Избранное"
              title="Избранное"
            >
              <Bookmark className="w-4 h-4 transition-all duration-300 group-hover:scale-110 group-hover:fill-[var(--accent)]/30" />
            </Link>

            {/* Energy Saver Toggle */}
            <button
              onClick={toggleEnergySaver}
              className={`w-10 h-10 rounded-lg border flex items-center justify-center transition-all ${
                isEnergySaver 
                  ? 'border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--accent)]' 
                  : 'border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
              }`}
              aria-label={isEnergySaver ? 'Включить анимации' : 'Режим энергосбережения'}
              title={isEnergySaver ? 'Анимации отключены' : 'Отключить анимации'}
            >
              {isEnergySaver ? (
                <ZapOff className="w-4 h-4" />
              ) : (
                <Zap className="w-4 h-4" />
              )}
            </button>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="w-14 h-7 rounded-full border border-[var(--border)] bg-[var(--bg-secondary)] relative cursor-pointer transition-all hover:border-[var(--accent)]"
              aria-label="Переключить тему"
            >
              <span
                className={`absolute top-1 w-5 h-5 rounded-full bg-[var(--accent)] transition-all duration-300 flex items-center justify-center ${isDark ? 'left-1' : 'left-8'}`}
                style={{ boxShadow: '0 0 10px var(--accent-glow)' }}
              >
                {isClient && (
                  isDark ? (
                    <Moon className="w-3 h-3 text-[var(--bg)]" />
                  ) : (
                    <Sun className="w-3 h-3 text-[var(--bg)]" />
                  )
                )}
              </span>
            </button>

            {/* User Menu */}
            <UserButton />

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden text-[var(--fg)]"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile Menu - Portal to body */}
      {isClient && createPortal(
        <MobileMenuOverlay
          items={items}
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
        />,
        document.body
      )}
    </>
  )
}
