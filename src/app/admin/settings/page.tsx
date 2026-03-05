'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import {
  Save, Settings, Loader2, Bell, MessageCircle, Globe, Lock, Palette, 
  Code, RefreshCw, Search, Download, Upload, ExternalLink, Check,
  Twitter, Facebook, Instagram, Github, Linkedin, Send, Mail,
  Shield, Database, Server, Zap, FileText, Image as ImageIcon,
  Users, Key, Link2, Eye, EyeOff, Info, AlertCircle, CheckCircle,
  XCircle, ChevronRight, Sparkles, Seeding, Edit, Copy
} from 'lucide-react'

interface SubscriptionSettings {
  enabled: boolean
  showInFooter: boolean
  showEmailForm: boolean
  showTelegram: boolean
  showSubstack: boolean
  telegramChannel: string
  telegramBot: string
  substackUrl: string
  emailSubject: string
  welcomeMessage: string
}

interface SeoSettings {
  metaTitle: string
  metaDescription: string
  metaKeywords: string
  ogImage: string
  googleAnalytics: string
  yandexMetrika: string
}

interface BlogSettings {
  siteName: string
  siteDescription: string
  siteUrl: string
  logo: string
  favicon: string
  footerText: string
  socialLinks: {
    twitter?: string
    facebook?: string
    instagram?: string
    github?: string
    linkedin?: string
    telegram?: string
    youtube?: string
  }
  postsPerPage: number
  allowComments: boolean
  requireModeration: boolean
  subscription: SubscriptionSettings
  seo?: SeoSettings
}

interface Stats {
  totalSettings: number
  socialLinks: number
  featuresEnabled: number
}

const SOCIAL_CONFIG = [
  { key: 'twitter', label: 'Twitter / X', icon: Twitter, placeholder: 'https://x.com/username', color: 'text-blue-400' },
  { key: 'facebook', label: 'Facebook', icon: Facebook, placeholder: 'https://facebook.com/username', color: 'text-blue-500' },
  { key: 'instagram', label: 'Instagram', icon: Instagram, placeholder: 'https://instagram.com/username', color: 'text-pink-400' },
  { key: 'telegram', label: 'Telegram', icon: Send, placeholder: 'https://t.me/username', color: 'text-cyan-400' },
  { key: 'github', label: 'GitHub', icon: Github, placeholder: 'https://github.com/username', color: 'text-gray-400' },
  { key: 'linkedin', label: 'LinkedIn', icon: Linkedin, placeholder: 'https://linkedin.com/in/username', color: 'text-blue-600' },
  { key: 'youtube', label: 'YouTube', icon: Eye, placeholder: 'https://youtube.com/@channel', color: 'text-red-500' },
]

const FEATURE_FLAGS = [
  { key: 'subscription.enabled', label: 'Подписка', icon: Bell },
  { key: 'allowComments', label: 'Комментарии', icon: MessageCircle },
  { key: 'subscription.showEmailForm', label: 'Email подписка', icon: Mail },
  { key: 'subscription.showTelegram', label: 'Telegram', icon: Send },
]

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState('general')
  const [showResetDialog, setShowResetDialog] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)
  const [originalSettings, setOriginalSettings] = useState<string>('')
  
  const [settings, setSettings] = useState<BlogSettings>({
    siteName: '',
    siteDescription: '',
    siteUrl: '',
    logo: '',
    favicon: '',
    footerText: '',
    socialLinks: {},
    postsPerPage: 10,
    allowComments: true,
    requireModeration: true,
    subscription: {
      enabled: true,
      showInFooter: true,
      showEmailForm: true,
      showTelegram: true,
      showSubstack: false,
      telegramChannel: '',
      telegramBot: '',
      substackUrl: '',
      emailSubject: 'Новая статья на ArtNext',
      welcomeMessage: 'Спасибо за подписку!'
    },
    seo: {
      metaTitle: '',
      metaDescription: '',
      metaKeywords: '',
      ogImage: '',
      googleAnalytics: '',
      yandexMetrika: ''
    }
  })

  // Stats calculation
  const stats: Stats = {
    totalSettings: Object.keys(settings).length,
    socialLinks: Object.values(settings.socialLinks).filter(Boolean).length,
    featuresEnabled: [
      settings.subscription.enabled,
      settings.allowComments,
      settings.subscription.showEmailForm,
      settings.subscription.showTelegram,
      settings.subscription.showSubstack
    ].filter(Boolean).length
  }

  // Track changes
  useEffect(() => {
    if (originalSettings) {
      setHasChanges(JSON.stringify(settings) !== originalSettings)
    }
  }, [settings, originalSettings])

  const fetchSettings = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/settings')
      const data = await res.json()
      if (data.success) {
        setSettings(prev => ({ ...prev, ...data.data }))
        setOriginalSettings(JSON.stringify({ ...settings, ...data.data }))
      }
    } catch (error) {
      console.error('Error fetching settings:', error)
      toast.error('Ошибка загрузки настроек')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSettings()
  }, [fetchSettings])

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      })

      const data = await res.json()

      if (data.success) {
        toast.success('Настройки сохранены')
        setOriginalSettings(JSON.stringify(settings))
        setHasChanges(false)
      } else {
        toast.error('Ошибка сохранения настроек')
      }
    } catch {
      toast.error('Ошибка сохранения настроек')
    } finally {
      setSaving(false)
    }
  }

  const handleExport = () => {
    const exportData = JSON.stringify(settings, null, 2)
    const blob = new Blob([exportData], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `settings-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Настройки экспортированы')
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string)
        setSettings(prev => ({ ...prev, ...imported }))
        toast.success('Настройки импортированы')
      } catch {
        toast.error('Ошибка чтения файла')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const updateSetting = (key: keyof BlogSettings, value: unknown) => {
    setSettings(prev => ({ ...prev, [key]: value }))
  }

  const updateSocialLink = (key: string, value: string) => {
    setSettings(prev => ({
      ...prev,
      socialLinks: { ...prev.socialLinks, [key]: value }
    }))
  }

  const updateSubscription = (key: keyof SubscriptionSettings, value: unknown) => {
    setSettings(prev => ({
      ...prev,
      subscription: { ...prev.subscription, [key]: value }
    }))
  }

  const updateSeo = (key: keyof SeoSettings, value: string) => {
    setSettings(prev => ({
      ...prev,
      seo: { ...prev.seo, [key]: value } as SeoSettings
    }))
  }

  // Filter tabs by search
  const getSearchResults = () => {
    if (!searchQuery) return []
    const query = searchQuery.toLowerCase()
    const results: { tab: string; items: string[] }[] = []
    
    // Check general settings
    if (settings.siteName?.toLowerCase().includes(query) ||
        settings.siteDescription?.toLowerCase().includes(query)) {
      results.push({ tab: 'general', items: ['Название сайта', 'Описание'] })
    }
    
    // Check social links
    Object.entries(settings.socialLinks).forEach(([key, value]) => {
      if (value?.toLowerCase().includes(query)) {
        results.push({ tab: 'social', items: [key] })
      }
    })
    
    return results
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--accent)]" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/admin">
            <Button variant="ghost" size="sm" className="text-[var(--fg-muted)]">
              ← Назад
            </Button>
          </Link>
          <div>
            <h1 className="font-display text-2xl font-bold flex items-center gap-2">
              <Settings className="h-6 w-6 text-[var(--accent)]" />
              Настройки
            </h1>
            <p className="text-[var(--fg-muted)] text-sm">
              Конфигурация сайта
              {hasChanges && (
                <Badge variant="outline" className="ml-2 text-xs border-yellow-500 text-yellow-500">
                  Не сохранено
                </Badge>
              )}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            className="border-[var(--border)]"
          >
            <Download className="h-4 w-4 mr-2" />
            Экспорт
          </Button>
          <label>
            <Button
              variant="outline"
              size="sm"
              className="border-[var(--border)] cursor-pointer"
              asChild
            >
              <span>
                <Upload className="h-4 w-4 mr-2" />
                Импорт
              </span>
            </Button>
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </label>
          <Button
            className="btn-cyber"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
            Сохранить
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="card-cyber">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[var(--accent)]/10 flex items-center justify-center">
                <Settings className="h-4 w-4 text-[var(--accent)]" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.totalSettings}</p>
                <p className="text-xs text-[var(--fg-muted)]">Параметров</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="card-cyber">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Link2 className="h-4 w-4 text-blue-400" />
              </div>
              <div>
                <p className="text-xl font-bold text-blue-400">{stats.socialLinks}</p>
                <p className="text-xs text-[var(--fg-muted)]">Соцсетей</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="card-cyber">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-green-500/10 flex items-center justify-center">
                <Zap className="h-4 w-4 text-green-400" />
              </div>
              <div>
                <p className="text-xl font-bold text-green-400">{stats.featuresEnabled}</p>
                <p className="text-xs text-[var(--fg-muted)]">Функций</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="card-cyber">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-purple-500/10 flex items-center justify-center">
                <Shield className="h-4 w-4 text-purple-400" />
              </div>
              <div>
                <p className="text-xl font-bold text-purple-400">
                  {settings.requireModeration ? 'Вкл' : 'Выкл'}
                </p>
                <p className="text-xs text-[var(--fg-muted)]">Модерация</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Search */}
      <Card className="card-cyber">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--fg-muted)]" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск по настройкам..."
              className="pl-9 bg-transparent border-[var(--border)]"
            />
          </div>
          {searchQuery && getSearchResults().length > 0 && (
            <div className="mt-3 p-3 bg-[var(--bg-secondary)] rounded-lg">
              <p className="text-xs text-[var(--fg-muted)] mb-2">Найдено в:</p>
              {getSearchResults().map((result, i) => (
                <Button
                  key={i}
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setActiveTab(result.tab)
                    setSearchQuery('')
                  }}
                  className="w-full justify-start"
                >
                  <ChevronRight className="h-3 w-3 mr-1" />
                  {result.tab === 'general' ? 'Основные' : 
                   result.tab === 'social' ? 'Соцсети' : result.tab}
                  <span className="text-xs text-[var(--fg-muted)] ml-2">
                    ({result.items.length})
                  </span>
                </Button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tabs Navigation */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'general', label: 'Сайт', icon: Globe },
          { id: 'social', label: 'Соцсети', icon: Palette },
          { id: 'subscription', label: 'Подписка', icon: Bell },
          { id: 'comments', label: 'Комментарии', icon: MessageCircle },
          { id: 'seo', label: 'SEO', icon: FileText },
          { id: 'security', label: 'Безопасность', icon: Lock },
        ].map((tab) => {
          const Icon = tab.icon
          return (
            <Button
              key={tab.id}
              variant={activeTab === tab.id ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                activeTab === tab.id 
                  ? 'btn-cyber' 
                  : 'border-[var(--border)]'
              )}
            >
              <Icon className="h-4 w-4 mr-2" />
              {tab.label}
            </Button>
          )
        })}
      </div>

      {/* General Settings */}
      {activeTab === 'general' && (
        <div className="grid gap-6">
          <Card className="card-cyber">
            <CardHeader>
              <CardTitle className="font-display flex items-center gap-2">
                <Globe className="h-5 w-5 text-[var(--accent)]" />
                Основные настройки
              </CardTitle>
              <CardDescription>Базовая конфигурация сайта</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Название сайта</Label>
                  <Input
                    value={settings.siteName}
                    onChange={(e) => updateSetting('siteName', e.target.value)}
                    placeholder="ArtNext"
                    className="mt-1 bg-transparent border-[var(--border)]"
                  />
                </div>
                <div>
                  <Label>URL сайта</Label>
                  <Input
                    value={settings.siteUrl}
                    onChange={(e) => updateSetting('siteUrl', e.target.value)}
                    placeholder="https://myblog.com"
                    className="mt-1 bg-transparent border-[var(--border)]"
                  />
                </div>
              </div>
              <div>
                <Label>Описание сайта</Label>
                <Textarea
                  value={settings.siteDescription}
                  onChange={(e) => updateSetting('siteDescription', e.target.value)}
                  placeholder="Киберпанк блог о технологиях..."
                  rows={2}
                  className="mt-1 bg-transparent border-[var(--border)]"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="card-cyber">
            <CardHeader>
              <CardTitle className="font-display flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-[var(--accent)]" />
                Логотип и брендинг
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>URL логотипа</Label>
                  <Input
                    value={settings.logo}
                    onChange={(e) => updateSetting('logo', e.target.value)}
                    placeholder="https://myblog.com/logo.png"
                    className="mt-1 bg-transparent border-[var(--border)]"
                  />
                  {settings.logo && (
                    <div className="mt-2 p-2 bg-[var(--bg-secondary)] rounded-lg border border-[var(--border)] inline-block">
                      <Image
                        src={settings.logo}
                        alt="Logo preview"
                        width={120}
                        height={40}
                        className="object-contain"
                      />
                    </div>
                  )}
                </div>
                <div>
                  <Label>Favicon URL</Label>
                  <Input
                    value={settings.favicon || ''}
                    onChange={(e) => updateSetting('favicon', e.target.value)}
                    placeholder="https://myblog.com/favicon.ico"
                    className="mt-1 bg-transparent border-[var(--border)]"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-cyber">
            <CardHeader>
              <CardTitle className="font-display flex items-center gap-2">
                <Server className="h-5 w-5 text-[var(--accent)]" />
                Системные настройки
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Постов на странице</Label>
                  <Input
                    type="number"
                    value={settings.postsPerPage}
                    onChange={(e) => updateSetting('postsPerPage', parseInt(e.target.value) || 10)}
                    min={1}
                    max={50}
                    className="mt-1 bg-transparent border-[var(--border)]"
                  />
                  <p className="text-xs text-[var(--fg-muted)] mt-1">
                    Рекомендуется: 6-12 постов
                  </p>
                </div>
                <div>
                  <Label>Текст футера</Label>
                  <Input
                    value={settings.footerText}
                    onChange={(e) => updateSetting('footerText', e.target.value)}
                    placeholder="© 2024 ArtNext. Все права защищены."
                    className="mt-1 bg-transparent border-[var(--border)]"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Social Links */}
      {activeTab === 'social' && (
        <Card className="card-cyber">
          <CardHeader>
            <CardTitle className="font-display flex items-center gap-2">
              <Palette className="h-5 w-5 text-[var(--accent)]" />
              Социальные сети
            </CardTitle>
            <CardDescription>
              Ссылки на ваши профили ({stats.socialLinks} из {SOCIAL_CONFIG.length} заполнено)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SOCIAL_CONFIG.map((social) => {
                const Icon = social.icon
                const hasValue = !!settings.socialLinks[social.key as keyof typeof settings.socialLinks]
                
                return (
                  <div key={social.key}>
                    <Label className="flex items-center gap-2">
                      <Icon className={cn("h-4 w-4", social.color)} />
                      {social.label}
                      {hasValue && (
                        <CheckCircle className="h-3 w-3 text-green-400" />
                      )}
                    </Label>
                    <Input
                      value={settings.socialLinks[social.key as keyof typeof settings.socialLinks] || ''}
                      onChange={(e) => updateSocialLink(social.key, e.target.value)}
                      placeholder={social.placeholder}
                      className={cn(
                        "mt-1 bg-transparent border-[var(--border)]",
                        hasValue && "border-green-500/50"
                      )}
                    />
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Subscription Settings */}
      {activeTab === 'subscription' && (
        <Card className="card-cyber">
          <CardHeader>
            <CardTitle className="font-display flex items-center gap-2">
              <Bell className="h-5 w-5 text-[var(--accent)]" />
              Настройки подписки
            </CardTitle>
            <CardDescription>Управление подпиской на новые статьи</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Enable subscription */}
            <div className="flex items-center justify-between p-4 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)]">
              <div className="flex items-center gap-3">
                <div className={cn(
                  "w-10 h-10 rounded-lg flex items-center justify-center",
                  settings.subscription.enabled ? "bg-green-500/10" : "bg-gray-500/10"
                )}>
                  {settings.subscription.enabled ? (
                    <Bell className="h-5 w-5 text-green-400" />
                  ) : (
                    <Bell className="h-5 w-5 text-gray-400" />
                  )}
                </div>
                <div>
                  <Label className="text-base">Включить подписку</Label>
                  <p className="text-sm text-[var(--fg-muted)]">Разрешить пользователям подписываться</p>
                </div>
              </div>
              <Switch
                checked={settings.subscription.enabled}
                onCheckedChange={(checked) => updateSubscription('enabled', checked)}
              />
            </div>

            {/* Show in footer */}
            <div className="flex items-center justify-between p-4 rounded-lg border border-[var(--border)]">
              <div>
                <Label className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-[var(--fg-muted)]" />
                  Показывать в футере
                </Label>
                <p className="text-sm text-[var(--fg-muted)]">Форма подписки в нижней части сайта</p>
              </div>
              <Switch
                checked={settings.subscription.showInFooter}
                onCheckedChange={(checked) => updateSubscription('showInFooter', checked)}
                disabled={!settings.subscription.enabled}
              />
            </div>

            {/* Email subscription */}
            <div className="p-4 rounded-lg border border-[var(--border)] space-y-4">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-blue-400" />
                  Email подписка
                </Label>
                <Switch
                  checked={settings.subscription.showEmailForm}
                  onCheckedChange={(checked) => updateSubscription('showEmailForm', checked)}
                  disabled={!settings.subscription.enabled}
                />
              </div>
              {settings.subscription.showEmailForm && settings.subscription.enabled && (
                <div className="grid gap-4 pl-6 border-l-2 border-blue-500/30">
                  <div>
                    <Label>Тема письма</Label>
                    <Input
                      value={settings.subscription.emailSubject}
                      onChange={(e) => updateSubscription('emailSubject', e.target.value)}
                      placeholder="Новая статья на ArtNext"
                      className="mt-1 bg-transparent border-[var(--border)]"
                    />
                  </div>
                  <div>
                    <Label>Приветственное сообщение</Label>
                    <Textarea
                      value={settings.subscription.welcomeMessage}
                      onChange={(e) => updateSubscription('welcomeMessage', e.target.value)}
                      placeholder="Спасибо за подписку!"
                      rows={2}
                      className="mt-1 bg-transparent border-[var(--border)]"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Telegram */}
            <div className="p-4 rounded-lg border border-[var(--border)] space-y-4">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <Send className="h-4 w-4 text-cyan-400" />
                  Telegram
                </Label>
                <Switch
                  checked={settings.subscription.showTelegram}
                  onCheckedChange={(checked) => updateSubscription('showTelegram', checked)}
                  disabled={!settings.subscription.enabled}
                />
              </div>
              {settings.subscription.showTelegram && settings.subscription.enabled && (
                <div className="grid gap-4 pl-6 border-l-2 border-cyan-500/30">
                  <div>
                    <Label>Канал Telegram</Label>
                    <Input
                      value={settings.subscription.telegramChannel}
                      onChange={(e) => updateSubscription('telegramChannel', e.target.value)}
                      placeholder="@channel_name или https://t.me/channel_name"
                      className="mt-1 bg-transparent border-[var(--border)]"
                    />
                  </div>
                  <div>
                    <Label>Бот Telegram (опционально)</Label>
                    <Input
                      value={settings.subscription.telegramBot}
                      onChange={(e) => updateSubscription('telegramBot', e.target.value)}
                      placeholder="@bot_name"
                      className="mt-1 bg-transparent border-[var(--border)]"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Substack */}
            <div className="p-4 rounded-lg border border-[var(--border)] space-y-4">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-orange-400" />
                  Substack
                </Label>
                <Switch
                  checked={settings.subscription.showSubstack}
                  onCheckedChange={(checked) => updateSubscription('showSubstack', checked)}
                  disabled={!settings.subscription.enabled}
                />
              </div>
              {settings.subscription.showSubstack && settings.subscription.enabled && (
                <div className="pl-6 border-l-2 border-orange-500/30">
                  <Label>URL Substack</Label>
                  <Input
                    value={settings.subscription.substackUrl}
                    onChange={(e) => updateSubscription('substackUrl', e.target.value)}
                    placeholder="https://yourname.substack.com"
                    className="mt-1 bg-transparent border-[var(--border)]"
                  />
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Comments Settings */}
      {activeTab === 'comments' && (
        <Card className="card-cyber">
          <CardHeader>
            <CardTitle className="font-display flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-[var(--accent)]" />
              Комментарии
            </CardTitle>
            <CardDescription>Настройки системы комментариев</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between p-4 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)]">
              <div className="flex items-center gap-3">
                <div className={cn(
                  "w-10 h-10 rounded-lg flex items-center justify-center",
                  settings.allowComments ? "bg-green-500/10" : "bg-red-500/10"
                )}>
                  {settings.allowComments ? (
                    <MessageCircle className="h-5 w-5 text-green-400" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-400" />
                  )}
                </div>
                <div>
                  <Label className="text-base">Разрешить комментарии</Label>
                  <p className="text-sm text-[var(--fg-muted)]">Включить комментарии к постам</p>
                </div>
              </div>
              <Switch
                checked={settings.allowComments}
                onCheckedChange={(checked) => updateSetting('allowComments', checked)}
              />
            </div>
            
            <div className="flex items-center justify-between p-4 rounded-lg border border-[var(--border)]">
              <div className="flex items-center gap-3">
                <div className={cn(
                  "w-10 h-10 rounded-lg flex items-center justify-center",
                  settings.requireModeration ? "bg-yellow-500/10" : "bg-gray-500/10"
                )}>
                  <Shield className={cn(
                    "h-5 w-5",
                    settings.requireModeration ? "text-yellow-400" : "text-gray-400"
                  )} />
                </div>
                <div>
                  <Label className="text-base">Модерация</Label>
                  <p className="text-sm text-[var(--fg-muted)]">Комментарии требуют одобрения</p>
                </div>
              </div>
              <Switch
                checked={settings.requireModeration}
                onCheckedChange={(checked) => updateSetting('requireModeration', checked)}
              />
            </div>

            {settings.requireModeration && (
              <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/30">
                <div className="flex items-start gap-3">
                  <Info className="h-5 w-5 text-yellow-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-yellow-400">Модерация включена</p>
                    <p className="text-xs text-[var(--fg-muted)] mt-1">
                      Новые комментарии будут появляться только после одобрения администратором. 
                      Управляйте комментариями в разделе "Комментарии" админ-панели.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* SEO Settings */}
      {activeTab === 'seo' && (
        <div className="grid gap-6">
          <Card className="card-cyber">
            <CardHeader>
              <CardTitle className="font-display flex items-center gap-2">
                <FileText className="h-5 w-5 text-[var(--accent)]" />
                Meta данные
              </CardTitle>
              <CardDescription>Настройки для поисковых систем</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Meta Title</Label>
                <Input
                  value={settings.seo?.metaTitle || ''}
                  onChange={(e) => updateSeo('metaTitle', e.target.value)}
                  placeholder={settings.siteName || "Название сайта"}
                  className="mt-1 bg-transparent border-[var(--border)]"
                />
                <p className="text-xs text-[var(--fg-muted)] mt-1">
                  Рекомендуется: 50-60 символов
                </p>
              </div>
              <div>
                <Label>Meta Description</Label>
                <Textarea
                  value={settings.seo?.metaDescription || ''}
                  onChange={(e) => updateSeo('metaDescription', e.target.value)}
                  placeholder={settings.siteDescription || "Описание сайта"}
                  rows={2}
                  className="mt-1 bg-transparent border-[var(--border)]"
                />
                <p className="text-xs text-[var(--fg-muted)] mt-1">
                  Рекомендуется: 150-160 символов
                </p>
              </div>
              <div>
                <Label>Meta Keywords</Label>
                <Input
                  value={settings.seo?.metaKeywords || ''}
                  onChange={(e) => updateSeo('metaKeywords', e.target.value)}
                  placeholder="ключевые, слова, через, запятую"
                  className="mt-1 bg-transparent border-[var(--border)]"
                />
              </div>
              <div>
                <Label>Open Graph Image</Label>
                <Input
                  value={settings.seo?.ogImage || ''}
                  onChange={(e) => updateSeo('ogImage', e.target.value)}
                  placeholder="https://myblog.com/og-image.png"
                  className="mt-1 bg-transparent border-[var(--border)]"
                />
                <p className="text-xs text-[var(--fg-muted)] mt-1">
                  Рекомендуемый размер: 1200x630 пикселей
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="card-cyber">
            <CardHeader>
              <CardTitle className="font-display flex items-center gap-2">
                <Database className="h-5 w-5 text-[var(--accent)]" />
                Аналитика
              </CardTitle>
              <CardDescription>Интеграция с системами аналитики</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="flex items-center gap-2">
                  <span className="text-blue-400">G</span>
                  Google Analytics ID
                </Label>
                <Input
                  value={settings.seo?.googleAnalytics || ''}
                  onChange={(e) => updateSeo('googleAnalytics', e.target.value)}
                  placeholder="G-XXXXXXXXXX или UA-XXXXXXXX-X"
                  className="mt-1 bg-transparent border-[var(--border)]"
                />
              </div>
              <div>
                <Label className="flex items-center gap-2">
                  <span className="text-red-400">Я</span>
                  Яндекс.Метрика
                </Label>
                <Input
                  value={settings.seo?.yandexMetrika || ''}
                  onChange={(e) => updateSeo('yandexMetrika', e.target.value)}
                  placeholder="XXXXXXXXXX"
                  className="mt-1 bg-transparent border-[var(--border)]"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Security Settings */}
      {activeTab === 'security' && (
        <div className="grid gap-6">
          <Card className="card-cyber">
            <CardHeader>
              <CardTitle className="font-display flex items-center gap-2">
                <Lock className="h-5 w-5 text-[var(--accent)]" />
                Безопасность
              </CardTitle>
              <CardDescription>Настройки безопасности и доступа</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Link href="/admin/users" className="block">
                <div className="flex items-center justify-between p-4 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)] hover:border-[var(--accent)] transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                      <Users className="h-5 w-5 text-blue-400" />
                    </div>
                    <div>
                      <p className="font-medium">Пользователи</p>
                      <p className="text-sm text-[var(--fg-muted)]">Управление аккаунтами и ролями</p>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-[var(--fg-muted)]" />
                </div>
              </Link>

              <Link href="/admin/access-codes" className="block">
                <div className="flex items-center justify-between p-4 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)] hover:border-[var(--accent)] transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                      <Key className="h-5 w-5 text-purple-400" />
                    </div>
                    <div>
                      <p className="font-medium">Коды доступа</p>
                      <p className="text-sm text-[var(--fg-muted)]">Генерация кодов для Pro функций</p>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-[var(--fg-muted)]" />
                </div>
              </Link>
            </CardContent>
          </Card>

          <Card className="card-cyber">
            <CardHeader>
              <CardTitle className="font-display flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[var(--accent)]" />
                Быстрые действия
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                variant="outline"
                className="w-full justify-start border-[var(--border)]"
                onClick={() => {
                  navigator.clipboard.writeText(JSON.stringify(settings, null, 2))
                  toast.success('Настройки скопированы в буфер')
                }}
              >
                <Copy className="h-4 w-4 mr-2" />
                Копировать настройки в буфер
              </Button>
              
              <Button
                variant="outline"
                className="w-full justify-start border-[var(--border)]"
                onClick={handleExport}
              >
                <Download className="h-4 w-4 mr-2" />
                Экспорт настроек в файл
              </Button>
              
              <label className="block">
                <Button
                  variant="outline"
                  className="w-full justify-start border-[var(--border)] cursor-pointer"
                  asChild
                >
                  <span>
                    <Upload className="h-4 w-4 mr-2" />
                    Импорт настроек из файла
                  </span>
                </Button>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImport}
                  className="hidden"
                />
              </label>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Floating Save Button */}
      {hasChanges && (
        <div className="fixed bottom-6 right-6 z-50">
          <Button
            className="btn-cyber shadow-lg"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Сохранить изменения
          </Button>
        </div>
      )}
    </div>
  )
}
