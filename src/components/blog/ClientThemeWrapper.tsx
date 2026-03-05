'use client'

import { useEffect, useSyncExternalStore } from 'react'
import { useThemeStore } from '@/stores/theme-store'
import { ThemeProvider as NextThemesProvider } from 'next-themes'

// Helper to safely get initial snapshot for SSR
const emptySubscribe = () => () => {}

interface ClientThemeWrapperProps {
  children: React.ReactNode
  initialThemeStyle?: string
  initialColorMode?: string
}

export function ClientThemeWrapper({ 
  children, 
  initialThemeStyle = 'cyberpunk',
  initialColorMode = 'dark'
}: ClientThemeWrapperProps) {
  const { themeStyle, colorMode, setThemeStyle, setColorMode } = useThemeStore()
  
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  // Initialize from server on mount
  useEffect(() => {
    if (initialThemeStyle) {
      setThemeStyle(initialThemeStyle as any)
    }
    if (initialColorMode) {
      setColorMode(initialColorMode as any)
    }
  }, []) // Only run once on mount

  // Apply theme class to html element
  useEffect(() => {
    if (!isClient) return

    const html = document.documentElement
    
    // Remove all theme classes
    html.classList.remove(
      'theme-cyberpunk', 'theme-minimal', 'theme-classic',
      'dark', 'light'
    )
    
    // Add current theme classes
    html.classList.add(`theme-${themeStyle}`, colorMode)
  }, [themeStyle, colorMode, isClient])

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme={initialColorMode}
      enableSystem={false}
      storageKey="artnext-theme"
    >
      {children}
    </NextThemesProvider>
  )
}
