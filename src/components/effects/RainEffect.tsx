'use client'

import { useSyncExternalStore, useEffect, useRef } from 'react'
import { useEnergySaver } from '@/lib/energy-saver'

// Characters for matrix rain
const matrixChars = "ARTNEX FARIDLEONOV The future belongs to those who blend technical skill with creative freedom 0123456789"

// Helper to safely get initial snapshot for SSR
const emptySubscribe = () => () => {}

export function RainEffect() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const dropsRef = useRef<number[]>([])
  const animationRef = useRef<number>(0)
  const { isEnergySaver } = useEnergySaver()
  
  // Safe way to check if we're on client
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  useEffect(() => {
    if (!isClient || !canvasRef.current || isEnergySaver) return
    
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    
    const fontSize = 14
    
    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      
      // Reinitialize drops on resize
      const columns = Math.floor(canvas.width / fontSize)
      dropsRef.current = []
      for (let i = 0; i < columns; i++) {
        dropsRef.current[i] = Math.random() * -100
      }
    }
    
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)
    
    // Initialize drops
    const columns = Math.floor(canvas.width / fontSize)
    dropsRef.current = []
    for (let i = 0; i < columns; i++) {
      dropsRef.current[i] = Math.random() * -100
    }
    
    // Animation loop
    const animate = () => {
      // Check if energy saver is enabled
      if (document.documentElement.classList.contains('energy-saver')) {
        return
      }
      
      const isDark = document.documentElement.classList.contains('dark')
      
      // Fade effect
      ctx.fillStyle = isDark ? 'rgba(10, 10, 10, 0.05)' : 'rgba(248, 249, 250, 0.05)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      
      // Character color
      ctx.fillStyle = isDark ? '#00ff41' : '#00b894'
      ctx.font = `${fontSize}px JetBrains Mono, monospace`
      
      for (let i = 0; i < dropsRef.current.length; i++) {
        const text = matrixChars[Math.floor(Math.random() * matrixChars.length)]
        const x = i * fontSize
        const y = dropsRef.current[i] * fontSize
        
        ctx.globalAlpha = Math.random() * 0.5 + 0.5
        ctx.fillText(text, x, y)
        
        if (y > canvas.height && Math.random() > 0.975) {
          dropsRef.current[i] = 0
        }
        dropsRef.current[i]++
      }
      
      ctx.globalAlpha = 1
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
  }, [isClient, isEnergySaver])

  // Don't render canvas in energy saver mode
  if (!isClient || isEnergySaver) return null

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
