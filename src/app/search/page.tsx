import { Metadata } from 'next'
import { Header } from '@/components/blog/Header'
import { Footer } from '@/components/blog/Footer'
import { PostCard } from '@/components/blog/PostCard'
import { Pagination } from '@/components/blog/Pagination'
import { Card } from '@/components/ui/card'
import { Search as SearchIcon, FileText } from 'lucide-react'
import { db } from '@/lib/db'
import { getBlogSettings, getCategories } from '@/lib/blog'

interface SearchPageProps {
  searchParams: Promise<{ q?: string; page?: string }>
}

export const metadata: Metadata = {
  title: 'Поиск',
  description: 'Поиск по записям блога',
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams
  const query = params.q || ''
  const page = parseInt(params.page || '1')
  const perPage = 9

  const [settings, categories] = await Promise.all([
    getBlogSettings(),
    getCategories()
  ])

  let posts: any[] = []
  let total = 0
  let pagination = {
    page,
    perPage,
    totalItems: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false
  }

  if (query.trim()) {
    const skip = (page - 1) * perPage

    const where = {
      status: 'PUBLISHED' as const,
      OR: [
        { title: { contains: query } },
        { excerpt: { contains: query } },
        { content: { contains: query } }
      ]
    }

    ;[posts, total] = await Promise.all([
      db.post.findMany({
        where,
        include: {
          author: { select: { id: true, name: true, email: true, avatar: true } },
          category: { select: { id: true, name: true, slug: true, color: true } },
          tags: { include: { tag: { select: { id: true, name: true, slug: true } } } },
          _count: { select: { comments: { where: { status: 'APPROVED' } } } }
        },
        orderBy: { publishedAt: 'desc' },
        skip,
        take: perPage
      }),
      db.post.count({ where })
    ])

    pagination = {
      page,
      perPage,
      totalItems: total,
      totalPages: Math.ceil(total / perPage),
      hasNext: skip + perPage < total,
      hasPrev: page > 1
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header siteName={settings.siteName} categories={categories} />

      <main className="flex-1 pt-24 pb-8">
        <div className="container mx-auto px-4">
          {/* Search Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <SearchIcon className="h-6 w-6 text-[var(--accent)]" />
              <h1 className="font-display text-3xl font-bold">Поиск</h1>
            </div>

            {/* Search Form */}
            <form action="/search" method="get" className="flex gap-2 max-w-xl">
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Поиск по записям..."
                className="form-cyber flex-1"
              />
              <button
                type="submit"
                className="btn-cyber"
              >
                Найти
              </button>
            </form>
          </div>

          {/* Results */}
          {query.trim() ? (
            <>
              <p className="text-[var(--fg-muted)] mb-6">
                Найдено {total} {total === 1 ? 'результат' : total < 5 ? 'результата' : 'результатов'} по запросу "{query}"
              </p>

              {posts.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {posts.map((post) => (
                      <PostCard key={post.id} post={post} />
                    ))}
                  </div>
                  <Pagination pagination={pagination} basePath={`/search?q=${encodeURIComponent(query)}`} />
                </>
              ) : (
                <Card className="card-cyber p-12 text-center">
                  <div className="corner-deco tl" />
                  <div className="corner-deco tr" />
                  <div className="corner-deco bl" />
                  <div className="corner-deco br" />
                  <FileText className="h-12 w-12 mx-auto mb-4 text-[var(--fg-muted)]" />
                  <h3 className="text-lg font-display font-bold mb-2">Ничего не найдено</h3>
                  <p className="text-[var(--fg-muted)]">
                    Попробуйте изменить поисковый запрос
                  </p>
                </Card>
              )}
            </>
          ) : (
            <Card className="card-cyber p-12 text-center">
              <div className="corner-deco tl" />
              <div className="corner-deco tr" />
              <div className="corner-deco bl" />
              <div className="corner-deco br" />
              <SearchIcon className="h-12 w-12 mx-auto mb-4 text-[var(--fg-muted)]" />
              <h3 className="text-lg font-display font-bold mb-2">Поиск по записям</h3>
              <p className="text-[var(--fg-muted)]">
                Введите ключевые слова для поиска
              </p>
            </Card>
          )}
        </div>
      </main>

      <Footer
        siteName={settings.siteName}
        footerText={settings.footerText}
        socialLinks={settings.socialLinks}
        categories={categories}
      />
    </div>
  )
}
