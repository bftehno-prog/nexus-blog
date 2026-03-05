'use client'

import { useMemo } from 'react'

interface ActivityData {
  date: string
  posts: number
  views: number
  comments: number
}

interface ActivityChartProps {
  data: ActivityData[]
  height?: number
}

export function ActivityChart({ data, height = 120 }: ActivityChartProps) {
  const maxValue = useMemo(() => {
    return Math.max(...data.map(d => Math.max(d.posts, d.views / 10, d.comments)))
  }, [data])
  
  const barWidth = 100 / data.length
  
  return (
    <div className="w-full" style={{ height }}>
      <div className="flex items-end justify-between h-full gap-1">
        {data.map((item, index) => {
          const postsHeight = (item.posts / maxValue) * 100
          const viewsHeight = (item.views / 10 / maxValue) * 100
          const commentsHeight = (item.comments / maxValue) * 100
          
          return (
            <div
              key={item.date}
              className="flex-1 flex flex-col items-center gap-1"
              style={{ minWidth: '20px' }}
            >
              {/* Bars */}
              <div className="w-full flex items-end justify-center gap-0.5 h-20">
                {/* Views bar */}
                <div
                  className="w-1.5 bg-purple-500/50 rounded-t transition-all duration-500 hover:bg-purple-500"
                  style={{ height: `${viewsHeight}%` }}
                  title={`Просмотры: ${item.views}`}
                />
                {/* Posts bar */}
                <div
                  className="w-1.5 bg-[var(--accent)] rounded-t transition-all duration-500 hover:brightness-110"
                  style={{ height: `${postsHeight}%` }}
                  title={`Посты: ${item.posts}`}
                />
                {/* Comments bar */}
                <div
                  className="w-1.5 bg-pink-500/50 rounded-t transition-all duration-500 hover:bg-pink-500"
                  style={{ height: `${commentsHeight}%` }}
                  title={`Комментарии: ${item.comments}`}
                />
              </div>
              
              {/* Date label */}
              <span className="text-xs text-[var(--fg-muted)] whitespace-nowrap">
                {new Date(item.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}
              </span>
            </div>
          )
        })}
      </div>
      
      {/* Legend */}
      <div className="flex items-center justify-center gap-4 mt-4 text-xs">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-[var(--accent)]" />
          <span className="text-[var(--fg-muted)]">Посты</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-purple-500/50" />
          <span className="text-[var(--fg-muted)]">Просмотры (÷10)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-pink-500/50" />
          <span className="text-[var(--fg-muted)]">Комментарии</span>
        </div>
      </div>
    </div>
  )
}

// Generate mock activity data for the last 7 days
export function generateMockActivity(): ActivityData[] {
  const data: ActivityData[] = []
  const today = new Date()
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    
    data.push({
      date: date.toISOString().split('T')[0],
      posts: Math.floor(Math.random() * 3),
      views: Math.floor(Math.random() * 500) + 100,
      comments: Math.floor(Math.random() * 10),
    })
  }
  
  return data
}
