'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Search,
  Bell,
  Plus,
  ChevronRight,
  Home,
  FileText,
  FolderOpen,
  Tag,
  Image as ImageIcon,
  MessageCircle,
  Users,
  Settings,
  Key,
  Menu as MenuIcon,
  Camera,
  LayoutDashboard,
  X,
  ExternalLink,
  Sparkles,
  Clock,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface BreadcrumbItem {
  label: string
  href?: string
}

interface Notification {
  id: string
  type: 'comment' | 'post' | 'system'
  message: string
  time: string
  read: boolean
  href?: string
}

interface SearchResult {
  type: 'post' | 'category' | 'tag' | 'user' | 'comment'
  id: string
  title: string
  subtitle: string
  href: string
}

// Map paths to readable names and icons
const pathConfig: Record<string, { label: string; icon: React.ElementType }> = {
  '/admin': { label: 'Дашборд', icon: LayoutDashboard },
  '/admin/posts': { label: 'Посты', icon: FileText },
  '/admin/categories': { label: 'Категории', icon: FolderOpen },
  '/admin/tags': { label: 'Теги', icon: Tag },
  '/admin/media': { label: 'Медиа', icon: ImageIcon },
  '/admin/comments': { label: 'Комментарии', icon: MessageCircle },
  '/admin/subscribers': { label: 'Подписчики', icon: Users },
  '/admin/users': { label: 'Пользователи', icon: Users },
  '/admin/access-codes': { label: 'Коды доступа', icon: Key },
  '/admin/menu': { label: 'Меню', icon: MenuIcon },
  '/admin/settings': { label: 'Настройки', icon: Settings },
  '/admin/profile': { label: 'Профиль', icon: Users },
}

const searchTypeIcons: Record<string, React.ElementType> = {
  post: FileText,
  category: FolderOpen,
  tag: Tag,
  user: Users,
  comment: MessageCircle,
}

// Generate breadcrumbs from pathname
function generateBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const breadcrumbs: BreadcrumbItem[] = [{ label: 'Главная', href: '/' }]
  
  const segments = pathname.split('/').filter(Boolean)
  let currentPath = ''
  
  for (let i = 0; i < segments.length; i++) {
    const segment = segments[i]
    currentPath += `/${segment}`
    
    // Skip dynamic segments (IDs)
    if (segment.match(/^[a-z0-9]{20,}$/) || segment === 'new') {
      continue
    }
    
    const config = pathConfig[currentPath]
    breadcrumbs.push({
      label: config?.label || segment.charAt(0).toUpperCase() + segment.slice(1),
      href: i === segments.length - 1 ? undefined : currentPath
    })
  }
  
  return breadcrumbs
}

// Mock notifications - in real app would come from API
const mockNotifications: Notification[] = [
  { id: '1', type: 'comment', message: 'Новый комментарий к посту "Нейронные сети"', time: '5 мин назад', read: false, href: '/admin/comments' },
  { id: '2', type: 'system', message: 'Резервная копия создана успешно', time: '1 час назад', read: true },
  { id: '3', type: 'comment', message: 'Комментарий ожидает модерации', time: '2 часа назад', read: false, href: '/admin/comments' },
]

export function AdminHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications)
  
  const searchRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  
  const breadcrumbs = generateBreadcrumbs(pathname)
  const unreadCount = notifications.filter(n => !n.read).length
  
  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false)
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])
  
  // Keyboard shortcut for search (Cmd/Ctrl + K)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen(true)
        setTimeout(() => searchInputRef.current?.focus(), 100)
      }
      if (e.key === 'Escape') {
        setSearchOpen(false)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])
  
  // Search API call with debounce
  useEffect(() => {
    if (!searchQuery || searchQuery.length < 2) {
      setSearchResults([])
      return
    }
    
    const timer = setTimeout(async () => {
      setSearchLoading(true)
      try {
        const res = await fetch(`/api/admin/search?q=${encodeURIComponent(searchQuery)}`)
        if (res.ok) {
          const data = await res.json()
          const allResults = [
            ...data.results.posts,
            ...data.results.categories,
            ...data.results.tags,
            ...data.results.users,
            ...data.results.comments,
          ]
          setSearchResults(allResults)
        }
      } catch (error) {
        console.error('Search error:', error)
      } finally {
        setSearchLoading(false)
      }
    }, 300)
    
    return () => clearTimeout(timer)
  }, [searchQuery])
  
  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  }
  
  const handleSearchResultClick = (href: string) => {
    setSearchOpen(false)
    setSearchQuery('')
    router.push(href)
  }

  return (
    <header className="sticky top-0 z-30 bg-[var(--bg-secondary)]/95 backdrop-blur-sm border-b border-[var(--border)]">
      <div className="flex items-center justify-between h-14 px-6">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-1 text-sm">
          {breadcrumbs.map((item, index) => (
            <div key={index} className="flex items-center gap-1">
              {index > 0 && <ChevronRight className="h-4 w-4 text-[var(--fg-muted)]" />}
              {item.href ? (
                <Link
                  href={item.href}
                  className="text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors"
                >
                  {item.label}
                </Link>
              ) : (
                <span className="text-[var(--fg)] font-medium">{item.label}</span>
              )}
            </div>
          ))}
        </nav>
        
        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Search */}
          <div ref={searchRef} className="relative">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchOpen(!searchOpen)
                setTimeout(() => searchInputRef.current?.focus(), 100)
              }}
              className="gap-2 text-[var(--fg-muted)]"
            >
              <Search className="h-4 w-4" />
              <span className="hidden md:inline">Поиск</span>
              <kbd className="hidden md:inline-flex h-5 w-5 items-center justify-center rounded bg-[var(--bg)] text-xs text-[var(--fg-muted)]">
                ⌘
              </kbd>
            </Button>
            
            {searchOpen && (
              <div className="absolute right-0 top-full mt-2 w-96 bg-[var(--card)] border border-[var(--border)] rounded-lg shadow-xl animate-fade-in overflow-hidden">
                <div className="p-2 border-b border-[var(--border)]">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)]" />
                    <Input
                      ref={searchInputRef}
                      placeholder="Поиск по постам, тегам, пользователям..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 border-0 focus-visible:ring-1 focus-visible:ring-[var(--accent)]"
                    />
                    {searchLoading && (
                      <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)] animate-spin" />
                    )}
                  </div>
                </div>
                
                {searchResults.length > 0 && (
                  <div className="max-h-64 overflow-y-auto p-1">
                    {searchResults.map((result) => {
                      const Icon = searchTypeIcons[result.type] || FileText
                      return (
                        <button
                          key={`${result.type}-${result.id}`}
                          onClick={() => handleSearchResultClick(result.href)}
                          className="w-full flex items-center gap-3 p-2 rounded hover:bg-[var(--bg-secondary)] transition-colors text-left"
                        >
                          <Icon className="h-4 w-4 text-[var(--fg-muted)] flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm truncate">{result.title}</p>
                            <p className="text-xs text-[var(--fg-muted)]">{result.subtitle}</p>
                          </div>
                          <ChevronRight className="h-4 w-4 text-[var(--fg-muted)]" />
                        </button>
                      )
                    })}
                  </div>
                )}
                
                {searchQuery.length >= 2 && searchResults.length === 0 && !searchLoading && (
                  <div className="p-4 text-center text-sm text-[var(--fg-muted)]">
                    Ничего не найдено
                  </div>
                )}
                
                {!searchQuery && (
                  <div className="p-4 text-center text-sm text-[var(--fg-muted)]">
                    Введите минимум 2 символа для поиска
                  </div>
                )}
              </div>
            )}
          </div>
          
          {/* Notifications */}
          <div ref={notifRef} className="relative">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className="relative text-[var(--fg-muted)]"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Button>
            
            {notificationsOpen && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-[var(--card)] border border-[var(--border)] rounded-lg shadow-xl animate-fade-in">
                <div className="flex items-center justify-between p-3 border-b border-[var(--border)]">
                  <span className="font-medium text-sm">Уведомления</span>
                  {unreadCount > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-1 text-xs text-[var(--accent)]"
                      onClick={markAllRead}
                    >
                      Прочитать все
                    </Button>
                  )}
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={cn(
                        'p-3 border-b border-[var(--border)] last:border-0 hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer',
                        !notif.read && 'bg-[var(--accent)]/5'
                      )}
                    >
                      <div className="flex items-start gap-2">
                        {notif.type === 'comment' ? (
                          <MessageCircle className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
                        ) : (
                          <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm truncate">{notif.message}</p>
                          <p className="text-xs text-[var(--fg-muted)] mt-1">{notif.time}</p>
                        </div>
                        {!notif.read && (
                          <span className="w-2 h-2 bg-[var(--accent)] rounded-full flex-shrink-0" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          {/* Quick Create */}
          <Link href="/admin/posts/new">
            <Button className="btn-cyber h-8 text-xs">
              <Plus className="h-3 w-3 mr-1" />
              <span className="hidden md:inline">Создать</span>
            </Button>
          </Link>
          
          {/* View Site */}
          <Link href="/" target="_blank">
            <Button variant="ghost" size="sm" className="text-[var(--fg-muted)]">
              <ExternalLink className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  )
}
