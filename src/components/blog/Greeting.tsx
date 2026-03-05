'use client'

import { useSyncExternalStore, useEffect, useState } from 'react'
import { Code2, Terminal, Braces, Cpu, Database, GitBranch } from 'lucide-react'

// Helper for SSR-safe client check
const emptySubscribe = () => () => {}

type TimeOfDay = 'morning' | 'day' | 'evening' | 'night'

interface GreetingConfig {
  greeting: string
  quote: string
  subquote: string
  color: string
  icons: typeof Code2[]
}

const greetings: Record<TimeOfDay, GreetingConfig> = {
  morning: {
    greeting: 'Доброе утро, пользователь',
    quote: '"Не пытайтесь согнуть ложку. Это невозможно...',
    subquote: 'Вместо этого попытайтесь понять истину." — Мальчик-оракул',
    color: '#f59e0b',
    icons: [Code2, Terminal, Braces]
  },
  day: {
    greeting: 'Добрый день, разработчик',
    quote: '"Сетевой эффект — это когда ценность продукта растёт',
    subquote: 'с каждым новым пользователем." — Трон',
    color: '#00ff41',
    icons: [Cpu, Database, GitBranch]
  },
  evening: {
    greeting: 'Добрый вечер, творец',
    quote: '"В игре на выживание',
    subquote: 'нет проигравших — только вышедшие из игры." — Трон: Наследие',
    color: '#00ffff',
    icons: [Braces, Code2, Terminal]
  },
  night: {
    greeting: 'Доброй ночи, кодер',
    quote: '"Ты можешь выйти из Матрицы,',
    subquote: 'но Матрица никогда не выйдет из тебя."',
    color: '#8b5cf6',
    icons: [Terminal, Cpu, GitBranch]
  }
}

function getTimeOfDay(hour: number): TimeOfDay {
  if (hour >= 5 && hour < 12) return 'morning'
  if (hour >= 12 && hour < 17) return 'day'
  if (hour >= 17 && hour < 23) return 'evening'
  return 'night'
}

// Glitch icon component
function GlitchIcon({ Icon, color, delay }: { Icon: typeof Code2; color: string; delay: number }) {
  return (
    <div 
      className="relative glitch-icon"
      style={{ 
        animationDelay: `${delay}ms`,
      }}
    >
      <Icon 
        className="w-5 h-5 transition-all duration-100"
        style={{ color }}
      />
    </div>
  )
}

export function Greeting() {
  const [isVisible, setIsVisible] = useState(true)
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  // Auto-hide after 10 seconds
  useEffect(() => {
    if (!mounted) return
    
    const timer = setTimeout(() => {
      setIsVisible(false)
    }, 10000)

    return () => clearTimeout(timer)
  }, [mounted])

  if (!mounted || !isVisible) {
    return null
  }

  const now = new Date()
  const hour = now.getHours()
  const timeOfDay = getTimeOfDay(hour)
  const config = greetings[timeOfDay]

  return (
    <div 
      className="text-center mb-8 greeting-container"
      style={{
        animation: 'fadeSlideIn 0.8s ease-out forwards, fadeOut 0.5s ease-out 9.5s forwards'
      }}
    >
      {/* Icons with glitch effect */}
      <div className="flex items-center justify-center gap-3 mb-4">
        {config.icons.map((Icon, index) => (
          <GlitchIcon 
            key={index} 
            Icon={Icon} 
            color={config.color} 
            delay={index * 200} 
          />
        ))}
      </div>

      {/* Greeting */}
      <h2 
        className="font-display text-xl md:text-2xl font-bold mb-4 tracking-wide"
        style={{ color: config.color }}
      >
        {config.greeting}
      </h2>

      {/* Quote */}
      <div className="max-w-xl mx-auto px-4">
        <p 
          className="font-mono text-sm md:text-base mb-2 opacity-90"
          style={{ color: config.color }}
        >
          {config.quote}
        </p>
        <p 
          className="font-mono text-xs md:text-sm opacity-60 italic"
          style={{ color: config.color }}
        >
          {config.subquote}
        </p>
      </div>

      {/* Decorative line */}
      <div 
        className="w-32 h-px mx-auto mt-4 opacity-30"
        style={{ background: `linear-gradient(90deg, transparent, ${config.color}, transparent)` }}
      />
    </div>
  )
}
