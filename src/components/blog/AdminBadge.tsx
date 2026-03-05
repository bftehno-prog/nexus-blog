'use client'

import { Shield, Crown, Edit3 } from 'lucide-react'

interface AdminBadgeProps {
  role: 'ADMIN' | 'EDITOR' | 'AUTHOR'
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
}

export function AdminBadge({ role, size = 'sm', showLabel = false }: AdminBadgeProps) {
  // Only show badge for ADMIN and EDITOR
  if (role === 'AUTHOR') return null

  const sizeClasses = {
    sm: 'text-[0.5rem] px-1 py-0.5 gap-0.5',
    md: 'text-[0.625rem] px-1.5 py-0.5 gap-1',
    lg: 'text-xs px-2 py-1 gap-1',
  }

  const iconSize = {
    sm: 'h-2.5 w-2.5',
    md: 'h-3 w-3',
    lg: 'h-3.5 w-3.5',
  }

  const roleConfig = {
    ADMIN: {
      icon: Crown,
      label: 'ADMIN',
      className: 'bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border-amber-400/50 text-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.3)]',
    },
    EDITOR: {
      icon: Edit3,
      label: 'EDITOR',
      className: 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 border-purple-400/50 text-purple-400 shadow-[0_0_8px_rgba(168,85,247,0.3)]',
    },
    AUTHOR: {
      icon: Shield,
      label: '',
      className: '',
    },
  }

  const config = roleConfig[role]
  const Icon = config.icon

  return (
    <span
      className={`
        inline-flex items-center font-display uppercase tracking-wider
        border rounded-sm animate-pulse-subtle
        ${sizeClasses[size]}
        ${config.className}
      `}
    >
      <Icon className={iconSize[size]} />
      {showLabel && <span>{config.label}</span>}
    </span>
  )
}
