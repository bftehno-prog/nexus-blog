'use client'

import { useEnergySaver } from '@/lib/energy-saver'
import { ZapOff } from 'lucide-react'

export function EnergySaverIndicator() {
  const { isEnergySaver } = useEnergySaver()

  if (!isEnergySaver) return null

  return (
    <div className="energy-saver-indicator">
      <ZapOff className="h-4 w-4" />
      <span>Режим энергосбережения</span>
    </div>
  )
}
