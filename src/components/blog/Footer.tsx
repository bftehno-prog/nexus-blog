'use client'

import Link from 'next/link'
import { Github, Twitter, Instagram, Rss } from 'lucide-react'
import { SubscriptionForm } from '@/components/subscription/SubscriptionForm'

interface SubscriptionSettings {
  enabled: boolean
  showInFooter: boolean
  showEmailForm: boolean
  showTelegram: boolean
  showSubstack: boolean
  telegramChannel: string
  telegramBot: string
  substackUrl: string
  welcomeMessage: string
}

interface FooterProps {
  siteName: string
  footerText: string
  socialLinks?: {
    twitter?: string
    facebook?: string
    instagram?: string
    github?: string
    linkedin?: string
  }
  categories: Array<{ id: string; name: string; slug: string }>
  subscription?: SubscriptionSettings
}

export function Footer({ siteName, socialLinks = {}, categories, subscription }: FooterProps) {
  const currentYear = new Date().getFullYear()

  const showSubscription = subscription?.enabled && subscription?.showInFooter

  return (
    <footer className="border-t border-[var(--border)] py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4">
        <div className={`grid grid-cols-1 md:grid-cols-4 gap-6 mb-8 ${showSubscription ? 'lg:grid-cols-5' : ''}`}>
          {/* About Section - Card Style */}
          <div className="card-cyber !p-4 relative">
            <div className="corner-deco tl" />
            <div className="corner-deco tr" />
            <div className="corner-deco bl" />
            <div className="corner-deco br" />
            
            <Link href="/" className="inline-flex items-center gap-1 font-display text-lg font-bold tracking-wider mb-3">
              <span className="text-[var(--accent)] neon-title">{siteName.split(' ')[0] || siteName}</span>
              <span className="opacity-50">{'//'}</span>
            </Link>
            <p className="text-sm text-[var(--fg-muted)] leading-relaxed">
              Цифровая платформа для тех, кто видит красоту в коде и ищет вдохновение в технологиях будущего.
            </p>
          </div>

          {/* Categories Section - Card Style */}
          <div className="card-cyber !p-4 relative">
            <div className="corner-deco tl" />
            <div className="corner-deco tr" />
            <div className="corner-deco bl" />
            <div className="corner-deco br" />
            
            <h3 className="font-display text-sm font-bold mb-3 text-[var(--accent)] flex items-center gap-2">
              <span className="text-[var(--fg-muted)]">{'<'}</span>
              Категории
              <span className="text-[var(--fg-muted)]">{'/>'}</span>
            </h3>
            <ul className="space-y-2">
              {categories.slice(0, 5).map((category) => (
                <li key={category.id}>
                  <Link
                    href={`/category/${category.slug}`}
                    className="nav-link text-xs"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
              {categories.length === 0 && (
                <li className="text-sm text-[var(--fg-muted)] opacity-50">[пусто]</li>
              )}
            </ul>
          </div>

          {/* Navigation Section - Card Style */}
          <div className="card-cyber !p-4 relative">
            <div className="corner-deco tl" />
            <div className="corner-deco tr" />
            <div className="corner-deco bl" />
            <div className="corner-deco br" />
            
            <h3 className="font-display text-sm font-bold mb-3 text-[var(--accent)] flex items-center gap-2">
              <span className="text-[var(--fg-muted)]">{'{'}</span>
              Навигация
              <span className="text-[var(--fg-muted)]">{'}'}</span>
            </h3>
            <ul className="space-y-2">
              <li>
                <Link href="/" className="nav-link text-xs">
                  Главная
                </Link>
              </li>
              <li>
                <Link href="/admin" className="nav-link text-xs">
                  Админ-панель
                </Link>
              </li>
              <li>
                <Link href="/admin/posts/new" className="nav-link text-xs">
                  Создать пост
                </Link>
              </li>
            </ul>
          </div>

          {/* Social Section - Card Style */}
          <div className="card-cyber !p-4 relative">
            <div className="corner-deco tl" />
            <div className="corner-deco tr" />
            <div className="corner-deco bl" />
            <div className="corner-deco br" />
            
            <h3 className="font-display text-sm font-bold mb-3 text-[var(--accent)] flex items-center gap-2">
              <span className="text-[var(--fg-muted)]">{'['}</span>
              Соцсети
              <span className="text-[var(--fg-muted)]">{']'}</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {socialLinks.twitter && (
                <a href={socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="social-icon">
                  <Twitter className="h-4 w-4" />
                </a>
              )}
              {socialLinks.github && (
                <a href={socialLinks.github} target="_blank" rel="noopener noreferrer" className="social-icon">
                  <Github className="h-4 w-4" />
                </a>
              )}
              {socialLinks.instagram && (
                <a href={socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="social-icon">
                  <Instagram className="h-4 w-4" />
                </a>
              )}
              <Link href="/api/rss" className="social-icon">
                <Rss className="h-4 w-4" />
              </Link>
            </div>
            
            {/* Status indicator */}
            <div className="mt-4 pt-3 border-t border-[var(--border)]">
              <div className="flex items-center gap-2 text-xs text-[var(--fg-muted)]">
                <span className="w-2 h-2 bg-[var(--accent)] rounded-full animate-pulse" />
                <span>Система: <span className="text-[var(--accent)]">ОНЛАЙН</span></span>
              </div>
            </div>
          </div>

          {/* Subscription Section - Card Style */}
          {showSubscription && (
            <div className="card-cyber !p-4 relative">
              <div className="corner-deco tl" />
              <div className="corner-deco tr" />
              <div className="corner-deco bl" />
              <div className="corner-deco br" />
              
              <SubscriptionForm settings={subscription} variant="footer" />
            </div>
          )}
        </div>

        {/* Bottom Section - Card Style */}
        <div className="card-cyber !p-4 relative">
          <div className="corner-deco tl" />
          <div className="corner-deco tr" />
          <div className="corner-deco bl" />
          <div className="corner-deco br" />
          
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-sm text-[var(--fg-muted)] flex items-center gap-1">
              <span className="text-[var(--accent)]">{'<'}</span>
              <span className="text-[var(--fg)]">{siteName}</span>
              <span>© {currentYear}</span>
              <span className="text-[var(--accent)]">{'/>'}</span>
            </div>
            <div className="text-xs text-[var(--fg-muted)]">
              CMS разработана <span className="text-[var(--accent)] font-medium glitch" data-text="Farid Leonov">Farid Leonov</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
