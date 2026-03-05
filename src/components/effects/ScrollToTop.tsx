'use client'

import { useState, useEffect } from 'react'
import { ChevronUp } from 'lucide-react'

export function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 300) {
        setIsVisible(true)
      } else {
        setIsVisible(false)
      }
    }

    window.addEventListener('scroll', toggleVisibility)
    return () => window.removeEventListener('scroll', toggleVisibility)
  }, [])

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  if (!isVisible) return null

  return (
    <button
      onClick={scrollToTop}
      className="fixed bottom-20 right-4 sm:bottom-8 sm:right-8 z-50 w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 border-[var(--accent)] bg-[var(--bg)] text-[var(--accent)] flex items-center justify-center transition-all duration-300 hover:bg-[var(--accent)] hover:text-[var(--bg)] hover:shadow-[0_0_20px_var(--accent-glow)]"
      aria-label="Наверх"
      style={{
        boxShadow: '0 0 10px var(--accent-glow)'
      }}
    >
      <ChevronUp className="w-5 h-5 sm:w-6 sm:h-6" />
    </button>
  )
}
