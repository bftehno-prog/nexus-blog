'use client'

import { useEffect, useSyncExternalStore } from 'react'
import { useThemeStore } from '@/stores/theme-store'

// Helper to safely get initial snapshot for SSR
const emptySubscribe = () => () => {}

interface ThemeProviderProps {
  children: React.ReactNode
  initialThemeStyle?: string
  initialColorMode?: string
}

export function ThemeProvider({ 
  children, 
  initialThemeStyle = 'cyberpunk',
  initialColorMode = 'dark'
}: ThemeProviderProps) {
  const { themeStyle, colorMode, setThemeStyle, setColorMode } = useThemeStore()
  
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  // Initialize from server on mount
  useEffect(() => {
    if (initialThemeStyle && initialThemeStyle !== themeStyle) {
      setThemeStyle(initialThemeStyle as any)
    }
    if (initialColorMode && initialColorMode !== colorMode) {
      setColorMode(initialColorMode as any)
    }
  }, [initialThemeStyle, initialColorMode])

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

  return <>{children}</>
}
