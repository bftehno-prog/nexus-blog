'use client'

import { useSyncExternalStore, useEffect, useRef } from 'react'
import { useEnergySaver } from '@/lib/energy-saver'
import { useThemeStore } from '@/stores/theme-store'

// Characters for matrix rain
const matrixChars = "ARTNEX FARIDLEONOV The future belongs to those who blend technical skill with creative freedom 0123456789"

// Helper to safely get initial snapshot for SSR
const emptySubscribe = () => () => {}

export function RainEffect() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const dropsRef = useRef<number[]>([])
  const glowingDropsRef = useRef<Set<number>>(new Set())
  const animationRef = useRef<number>(0)
  const frameCountRef = useRef<number>(0)
  const { isEnergySaver } = useEnergySaver()
  const { themeStyle } = useThemeStore()
  
  // Safe way to check if we're on client
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  // Only show rain for cyberpunk theme
  const shouldShowRain = themeStyle === 'cyberpunk'

  useEffect(() => {
    if (!isClient || !canvasRef.current || isEnergySaver || !shouldShowRain) {
      // Clear canvas if theme changed
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d')
        if (ctx) {
          ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
        }
      }
      return
    }
    
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    
    const fontSize = 14
    const speedMultiplier = 0.5 // Slower rain (was 1)
    
    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      
      // Reinitialize drops on resize
      const columns = Math.floor(canvas.width / fontSize)
      dropsRef.current = []
      glowingDropsRef.current = new Set()
      for (let i = 0; i < columns; i++) {
        dropsRef.current[i] = Math.random() * -100
        // Randomly mark some columns as glowing
        if (Math.random() < 0.05) {
          glowingDropsRef.current.add(i)
        }
      }
    }
    
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)
    
    // Initialize drops
    const columns = Math.floor(canvas.width / fontSize)
    dropsRef.current = []
    glowingDropsRef.current = new Set()
    for (let i = 0; i < columns; i++) {
      dropsRef.current[i] = Math.random() * -100
      // Randomly mark some columns as glowing
      if (Math.random() < 0.05) {
        glowingDropsRef.current.add(i)
      }
    }
    
    // Animation loop
    const animate = () => {
      // Check if energy saver is enabled or theme changed
      if (document.documentElement.classList.contains('energy-saver') ||
          !document.documentElement.classList.contains('theme-cyberpunk')) {
        return
      }
      
      frameCountRef.current++
      
      // Only update every 2nd frame for slower effect
      if (frameCountRef.current % 2 !== 0) {
        animationRef.current = requestAnimationFrame(animate)
        return
      }
      
      const isDark = document.documentElement.classList.contains('dark')
      
      // Fade effect - slightly stronger for slower trails
      ctx.fillStyle = isDark ? 'rgba(10, 10, 10, 0.08)' : 'rgba(248, 249, 250, 0.08)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      
      ctx.font = `${fontSize}px JetBrains Mono, monospace`
      
      for (let i = 0; i < dropsRef.current.length; i++) {
        const text = matrixChars[Math.floor(Math.random() * matrixChars.length)]
        const x = i * fontSize
        const y = dropsRef.current[i] * fontSize
        
        const isGlowing = glowingDropsRef.current.has(i)
        
        if (isGlowing) {
          // Glowing characters with bright color and shadow
          ctx.fillStyle = isDark ? '#00ff41' : '#00b894'
          ctx.shadowColor = isDark ? '#00ff41' : '#00b894'
          ctx.shadowBlur = 15
          ctx.globalAlpha = 0.9 + Math.random() * 0.1
        } else {
          // Regular characters
          ctx.shadowBlur = 0
          ctx.fillStyle = isDark ? '#00ff41' : '#00b894'
          ctx.globalAlpha = Math.random() * 0.3 + 0.2 // Dimmer for non-glowing
        }
        
        ctx.fillText(text, x, y)
        
        // Randomly change glowing drops
        if (Math.random() < 0.001) {
          if (glowingDropsRef.current.has(i)) {
            glowingDropsRef.current.delete(i)
          } else {
            glowingDropsRef.current.add(i)
          }
        }
        
        if (y > canvas.height && Math.random() > 0.975) {
          dropsRef.current[i] = 0
          // Chance to become glowing when reset
          if (Math.random() < 0.05) {
            glowingDropsRef.current.add(i)
          }
        }
        
        // Slower drop speed
        dropsRef.current[i] += speedMultiplier
      }
      
      ctx.globalAlpha = 1
      ctx.shadowBlur = 0
      animationRef.current = requestAnimationFrame(animate)
    }
    
    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!prefersReducedMotion) {
      animate()
    }
    
    return () => {
      window.removeEventListener('resize', resizeCanvas)
      cancelAnimationFrame(animationRef.current)
    }
  }, [isClient, isEnergySaver, shouldShowRain])

  // Don't render canvas in energy saver mode or non-cyberpunk theme
  if (!isClient || isEnergySaver || !shouldShowRain) return null

  return (
    <canvas
      ref={canvasRef}
      id="matrix-canvas"
      data-webgl="true"
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
        opacity: 0.4,
      }}
    />
  )
}
