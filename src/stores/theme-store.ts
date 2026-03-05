'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ThemeStyle = 'cyberpunk' | 'minimal' | 'classic'
export type ColorMode = 'dark' | 'light'

interface ThemeState {
  themeStyle: ThemeStyle
  colorMode: ColorMode
  setThemeStyle: (style: ThemeStyle) => void
  setColorMode: (mode: ColorMode) => void
  toggleColorMode: () => void
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      themeStyle: 'cyberpunk',
      colorMode: 'dark',
      setThemeStyle: (style) => set({ themeStyle: style }),
      setColorMode: (mode) => set({ colorMode: mode }),
      toggleColorMode: () => set({ colorMode: get().colorMode === 'dark' ? 'light' : 'dark' }),
    }),
    {
      name: 'artnext-theme-store',
    }
  )
)

// Helper hook to get combined theme class
export function useThemeClass() {
  const { themeStyle, colorMode } = useThemeStore()
  return `theme-${themeStyle} ${colorMode}`
}

// Theme options for UI
export const themeOptions: { value: ThemeStyle; label: string; description: string }[] = [
  {
    value: 'cyberpunk',
    label: 'Cyberpunk',
    description: 'Неоновый киберпанк стиль с эффектами Matrix',
  },
  {
    value: 'minimal',
    label: 'Минимализм',
    description: 'Чистый и элегантный дизайн без лишнего',
  },
  {
    value: 'classic',
    label: 'Классика',
    description: 'Традиционный блог-стиль в духе Habr',
  },
]
