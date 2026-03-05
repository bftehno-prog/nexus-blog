'use client'

import { useSyncExternalStore } from 'react'
import { useThemeStore } from '@/stores/theme-store'

// Helper to safely get initial snapshot for SSR
const emptySubscribe = () => () => {}

export function ThemeEffects() {
  const { themeStyle } = useThemeStore()
  
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  // Only show grid and scanlines for cyberpunk theme
  if (!isClient || themeStyle !== 'cyberpunk') {
    return null
  }

  return (
    <>
      {/* Grid Background */}
      <div className="grid-bg" />

      {/* Scanlines */}
      <div className="scanlines" />
    </>
  )
}
