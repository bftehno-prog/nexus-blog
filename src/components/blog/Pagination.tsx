import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { PaginationInfo } from '@/types'

interface PaginationProps {
  pagination: PaginationInfo
  basePath: string
}

export function Pagination({ pagination, basePath }: PaginationProps) {
  const { page, totalPages, hasNext, hasPrev } = pagination

  if (totalPages <= 1) return null

  const getPageUrl = (pageNum: number) => {
    const separator = basePath.includes('?') ? '&' : '?'
    return pageNum === 1 ? basePath : `${basePath}${separator}page=${pageNum}`
  }

  return (
    <nav className="flex items-center justify-center gap-2 mt-8" aria-label="Навигация по страницам">
      {/* Previous */}
      {hasPrev ? (
        <Link href={getPageUrl(page - 1)}>
          <Button variant="outline" size="sm" className="border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]">
            <ChevronLeft className="h-4 w-4 mr-1" />
            Назад
          </Button>
        </Link>
      ) : (
        <Button variant="outline" size="sm" disabled className="border-[var(--border)] opacity-50">
          <ChevronLeft className="h-4 w-4 mr-1" />
          Назад
        </Button>
      )}

      {/* Page numbers */}
      <div className="flex items-center gap-1">
        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
          let pageNum: number
          
          if (totalPages <= 5) {
            pageNum = i + 1
          } else if (page <= 3) {
            pageNum = i + 1
          } else if (page >= totalPages - 2) {
            pageNum = totalPages - 4 + i
          } else {
            pageNum = page - 2 + i
          }

          const isActive = pageNum === page

          return (
            <Link key={pageNum} href={getPageUrl(pageNum)}>
              <Button
                variant="outline"
                size="sm"
                className={`${
                  isActive 
                    ? 'bg-[var(--accent)] text-[var(--bg)] border-[var(--accent)]' 
                    : 'border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]'
                }`}
              >
                {pageNum}
              </Button>
            </Link>
          )
        })}
      </div>

      {/* Next */}
      {hasNext ? (
        <Link href={getPageUrl(page + 1)}>
          <Button variant="outline" size="sm" className="border-[var(--border)] text-[var(--fg-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)]">
            Вперёд
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </Link>
      ) : (
        <Button variant="outline" size="sm" disabled className="border-[var(--border)] opacity-50">
          Вперёд
          <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      )}
    </nav>
  )
}
