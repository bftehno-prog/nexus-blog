'use client'

import { ReactNode } from 'react'

interface HeroAnimatedProps {
  tag: ReactNode
  title: ReactNode
  description: ReactNode
  buttons: ReactNode
  stats: ReactNode
}

export function HeroAnimated({ tag, title, description, buttons, stats }: HeroAnimatedProps) {
  return (
    <div>
      <div className="animate-slide-up">{tag}</div>
      <div className="animate-slide-up-1">{title}</div>
      <div className="animate-slide-up-2">{description}</div>
      <div className="animate-slide-up-3">{buttons}</div>
      <div className="animate-slide-up-4">{stats}</div>
    </div>
  )
}
