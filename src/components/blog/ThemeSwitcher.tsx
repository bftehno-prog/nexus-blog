'use client'

import { useState, useRef, useEffect } from 'react'
import { Palette, Check, Monitor, Moon, Sun, Sparkles, Newspaper } from 'lucide-react'
import { useThemeStore, themeOptions, ThemeStyle, ColorMode } from '@/stores/theme-store'

interface ThemeSwitcherProps {
  compact?: boolean
}

const themeIcons: Record<ThemeStyle, React.ReactNode> = {
  cyberpunk: <Sparkles className="w-4 h-4" />,
  minimal: <Monitor className="w-4 h-4" />,
  classic: <Newspaper className="w-4 h-4" />,
}

const colorModeIcons: Record<ColorMode, React.ReactNode> = {
  dark: <Moon className="w-3 h-3" />,
  light: <Sun className="w-3 h-3" />,
}

export function ThemeSwitcher({ compact = false }: ThemeSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const { themeStyle, colorMode, setThemeStyle, setColorMode } = useThemeStore()

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Save theme to server when changed
  useEffect(() => {
    fetch('/api/settings/theme', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ themeStyle, colorMode }),
    }).catch(() => {
      // Silently fail - local storage persists anyway
    })
  }, [themeStyle, colorMode])

  if (compact) {
    return (
      <div className="flex items-center gap-1">
        {/* Color Mode Toggle */}
        <button
          onClick={() => setColorMode(colorMode === 'dark' ? 'light' : 'dark')}
          className="w-8 h-8 rounded-lg border border-[var(--border)] flex items-center justify-center transition-all hover:border-[var(--accent)] hover:text-[var(--accent)]"
          aria-label="Переключить цветовую схему"
          title={colorMode === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
        >
          {colorModeIcons[colorMode]}
        </button>

        {/* Theme Style Toggle */}
        <button
          onClick={() => {
            const styles: ThemeStyle[] = ['cyberpunk', 'minimal', 'classic']
            const currentIndex = styles.indexOf(themeStyle)
            const nextIndex = (currentIndex + 1) % styles.length
            setThemeStyle(styles[nextIndex])
          }}
          className="w-8 h-8 rounded-lg border border-[var(--border)] flex items-center justify-center transition-all hover:border-[var(--accent)] hover:text-[var(--accent)]"
          aria-label="Переключить стиль темы"
          title={`Стиль: ${themeOptions.find(t => t.value === themeStyle)?.label}`}
        >
          {themeIcons[themeStyle]}
        </button>
      </div>
    )
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-all"
        aria-label="Настройки темы"
      >
        <Palette className="w-4 h-4" />
        <span className="text-sm font-medium hidden sm:inline">
          {themeOptions.find(t => t.value === themeStyle)?.label}
        </span>
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-72 bg-[var(--card)] border border-[var(--border)] rounded-lg shadow-xl z-50 overflow-hidden animate-fade-in">
          {/* Header */}
          <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--bg-secondary)]">
            <h3 className="font-semibold text-sm">Выберите тему</h3>
          </div>

          {/* Color Mode */}
          <div className="px-4 py-3 border-b border-[var(--border)]">
            <p className="text-xs text-[var(--fg-muted)] mb-2">Цветовая схема</p>
            <div className="flex gap-2">
              {(['dark', 'light'] as ColorMode[]).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setColorMode(mode)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg border transition-all ${
                    colorMode === mode
                      ? 'border-[var(--accent)] bg-[var(--accent-glow)] text-[var(--accent)]'
                      : 'border-[var(--border)] hover:border-[var(--accent)]'
                  }`}
                >
                  {colorModeIcons[mode]}
                  <span className="text-sm capitalize">{mode === 'dark' ? 'Тёмная' : 'Светлая'}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Theme Styles */}
          <div className="p-2">
            <p className="text-xs text-[var(--fg-muted)] mb-2 px-2">Стиль оформления</p>
            {themeOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => {
                  setThemeStyle(option.value)
                  setIsOpen(false)
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                  themeStyle === option.value
                    ? 'bg-[var(--accent-glow)] text-[var(--accent)]'
                    : 'hover:bg-[var(--bg-secondary)]'
                }`}
              >
                <span className={`flex-shrink-0 ${themeStyle === option.value ? 'text-[var(--accent)]' : 'text-[var(--fg-muted)]'}`}>
                  {themeIcons[option.value]}
                </span>
                <div className="flex-1 text-left">
                  <div className="text-sm font-medium">{option.label}</div>
                  <div className="text-xs text-[var(--fg-muted)]">{option.description}</div>
                </div>
                {themeStyle === option.value && (
                  <Check className="w-4 h-4 text-[var(--accent)]" />
                )}
              </button>
            ))}
          </div>

          {/* Preview */}
          <div className="px-4 py-3 border-t border-[var(--border)] bg-[var(--bg-secondary)]">
            <div className="flex items-center justify-between text-xs text-[var(--fg-muted)]">
              <span>Текущая: {themeOptions.find(t => t.value === themeStyle)?.label} ({colorMode === 'dark' ? 'тёмная' : 'светлая'})</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
