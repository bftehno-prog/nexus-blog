'use client'

import { useState } from 'react'
import { Mail, Send, Loader2, Check, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'

interface SubscriptionSettings {
  enabled: boolean
  showEmailForm: boolean
  showTelegram: boolean
  showSubstack: boolean
  telegramChannel: string
  telegramBot: string
  substackUrl: string
  welcomeMessage: string
}

interface SubscriptionFormProps {
  settings: SubscriptionSettings
  variant?: 'footer' | 'inline'
}

export function SubscriptionForm({ settings, variant = 'footer' }: SubscriptionFormProps) {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [subscribed, setSubscribed] = useState(false)

  if (!settings.enabled) return null

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!email) {
      toast.error('Введите email')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })

      const data = await res.json()

      if (data.success) {
        setSubscribed(true)
        toast.success(data.message || 'Спасибо за подписку!')
        setEmail('')
      } else {
        toast.error(data.error || 'Ошибка подписки')
      }
    } catch (error) {
      toast.error('Ошибка подписки')
    } finally {
      setLoading(false)
    }
  }

  const isFooter = variant === 'footer'

  return (
    <div className={isFooter ? 'space-y-4' : 'space-y-6'}>
      {isFooter ? (
        // Footer variant
        <>
          <h3 className="font-display font-bold text-lg flex items-center gap-2">
            <Mail className="h-5 w-5 text-[var(--accent)]" />
            Подписаться
          </h3>
          
          {/* Email Form */}
          {settings.showEmailForm && !subscribed && (
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Ваш email"
                className="bg-transparent border-[var(--border)] text-sm"
              />
              <Button
                type="submit"
                size="sm"
                className="btn-cyber shrink-0"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </form>
          )}

          {subscribed && (
            <div className="flex items-center gap-2 text-[var(--accent)] text-sm">
              <Check className="h-4 w-4" />
              Подписка оформлена!
            </div>
          )}

          {/* External Links */}
          <div className="flex flex-wrap gap-2">
            {settings.showTelegram && settings.telegramChannel && (
              <a
                href={settings.telegramChannel.startsWith('http') 
                  ? settings.telegramChannel 
                  : `https://t.me/${settings.telegramChannel.replace('@', '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-[var(--fg-muted)] hover:text-[#0088cc] transition-colors"
              >
                <Send className="h-4 w-4" />
                Telegram
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
            
            {settings.showSubstack && settings.substackUrl && (
              <a
                href={settings.substackUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-[var(--fg-muted)] hover:text-[#ff6719] transition-colors"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22.5 8.5v7.5c0 1.5-1 2.5-2.5 2.5H4c-1.5 0-2.5-1-2.5-2.5V8.5l10.5 5 10.5-5zm0-2L12 11.5 1.5 6.5c0-1.5 1-2.5 2.5-2.5h16c1.5 0 2.5 1 2.5 2.5z"/>
                </svg>
                Substack
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </>
      ) : (
        // Inline variant (for main content)
        <>
          <div className="text-center">
            <h3 className="font-display text-2xl font-bold mb-2">
              Будьте в курсе новых статей
            </h3>
            <p className="text-[var(--fg-muted)]">
              Подпишитесь на рассылку и получайте уведомления о новых публикациях
            </p>
          </div>

          {settings.showEmailForm && !subscribed && (
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Ваш email"
                className="bg-transparent border-[var(--border)]"
              />
              <Button
                type="submit"
                className="btn-cyber shrink-0"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Mail className="h-4 w-4 mr-2" />
                )}
                Подписаться
              </Button>
            </form>
          )}

          {subscribed && (
            <div className="text-center">
              <div className="inline-flex items-center gap-2 text-[var(--accent)] bg-[var(--accent)]/10 px-4 py-2 rounded-lg">
                <Check className="h-5 w-5" />
                <span>{settings.welcomeMessage || 'Спасибо за подписку!'}</span>
              </div>
            </div>
          )}

          {/* External Links */}
          <div className="flex justify-center gap-4">
            {settings.showTelegram && settings.telegramChannel && (
              <a
                href={settings.telegramChannel.startsWith('http') 
                  ? settings.telegramChannel 
                  : `https://t.me/${settings.telegramChannel.replace('@', '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border)] hover:border-[#0088cc] hover:text-[#0088cc] transition-all"
              >
                <Send className="h-5 w-5" />
                <span>Telegram канал</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
            
            {settings.showSubstack && settings.substackUrl && (
              <a
                href={settings.substackUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border)] hover:border-[#ff6719] hover:text-[#ff6719] transition-all"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22.5 8.5v7.5c0 1.5-1 2.5-2.5 2.5H4c-1.5 0-2.5-1-2.5-2.5V8.5l10.5 5 10.5-5zm0-2L12 11.5 1.5 6.5c0-1.5 1-2.5 2.5-2.5h16c1.5 0 2.5 1 2.5 2.5z"/>
                </svg>
                <span>Substack</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </>
      )}
    </div>
  )
}
