'use client'

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode, type Dispatch, type SetStateAction } from 'react'

interface EnergySaverContextType {
  isEnergySaver: boolean
  toggleEnergySaver: () => void
  setEnergySaver: Dispatch<SetStateAction<boolean>>
}

const EnergySaverContext = createContext<EnergySaverContextType | null>(null)

const STORAGE_KEY = 'artnex_energy_saver'

// Helper to get initial value (only runs on client)
function getInitialEnergySaver(): boolean {
  if (typeof window === 'undefined') return false
  
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored !== null) {
    return stored === 'true'
  }
  
  // Check system preference
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function EnergySaverProvider({ children }: { children: ReactNode }) {
  // Use lazy initialization to avoid SSR issues
  const [isEnergySaver, setIsEnergySaver] = useState(getInitialEnergySaver)

  // Update document class and localStorage when changed
  useEffect(() => {
    // Update localStorage
    localStorage.setItem(STORAGE_KEY, String(isEnergySaver))

    // Update document class for CSS
    if (isEnergySaver) {
      document.documentElement.classList.add('energy-saver')
    } else {
      document.documentElement.classList.remove('energy-saver')
    }

    // Update CSS custom property for JS access
    document.documentElement.style.setProperty('--energy-saver', isEnergySaver ? '1' : '0')
  }, [isEnergySaver])

  const toggleEnergySaver = useCallback(() => {
    setIsEnergySaver(prev => !prev)
  }, [])

  return (
    <EnergySaverContext.Provider value={{ isEnergySaver, toggleEnergySaver, setEnergySaver: setIsEnergySaver }}>
      {children}
    </EnergySaverContext.Provider>
  )
}

export function useEnergySaver() {
  const context = useContext(EnergySaverContext)
  if (!context) {
    throw new Error('useEnergySaver must be used within EnergySaverProvider')
  }
  return context
}

// Hook for components to check if animations should be disabled
export function useReducedMotion() {
  const { isEnergySaver } = useEnergySaver()
  return isEnergySaver
}

// HOC to wrap animated components
export function withEnergySaver<P extends object>(
  Component: React.ComponentType<P>,
  StaticFallback?: React.ComponentType<P>
) {
  return function EnergySaverWrapper(props: P) {
    const { isEnergySaver } = useEnergySaver()
    
    if (isEnergySaver && StaticFallback) {
      return <StaticFallback {...props} />
    }
    
    if (isEnergySaver) {
      // Return null to completely hide animated components
      return null
    }
    
    return <Component {...props} />
  }
}
