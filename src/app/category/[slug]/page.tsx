import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import { Header } from '@/components/blog/Header'
import { Footer } from '@/components/blog/Footer'
import { PostCard } from '@/components/blog/PostCard'
import { Pagination } from '@/components/blog/Pagination'
import { Card } from '@/components/ui/card'
import { FileText } from 'lucide-react'
import { db } from '@/lib/db'
import { getBlogSettings, getCategories } from '@/lib/blog'

interface CategoryPageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ page?: string }>
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params
  const category = await db.category.findUnique({ where: { slug } })

  if (!category) {
    return { title: 'Категория не найдена' }
  }

  return {
    title: `${category.name} - Записи`,
    description: category.description || `Записи в категории ${category.name}`,
  }
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const [{ slug }, queryParams] = await Promise.all([params, searchParams])
  const page = parseInt(queryParams.page || '1')
  const perPage = 9

  const [category, settings, categories] = await Promise.all([
    db.category.findUnique({ where: { slug } }),
    getBlogSettings(),
    getCategories()
  ])

  if (!category) {
    notFound()
  }

  const skip = (page - 1) * perPage

  const [posts, total] = await Promise.all([
    db.post.findMany({
      where: { categoryId: category.id, status: 'PUBLISHED' },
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
    db.post.count({ where: { categoryId: category.id, status: 'PUBLISHED' } })
  ])

  const pagination = {
    page,
    perPage,
    totalItems: total,
    totalPages: Math.ceil(total / perPage),
    hasNext: skip + perPage < total,
    hasPrev: page > 1
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header siteName={settings.siteName} categories={categories} />

      <main className="flex-1 pt-24 pb-8">
        <div className="container mx-auto px-4">
          {/* Category Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: category.color, boxShadow: `0 0 15px ${category.color}` }}
              />
              <h1 className="font-display text-3xl font-bold">{category.name}</h1>
            </div>
            {category.description && (
              <p className="text-[var(--fg-muted)]">{category.description}</p>
            )}
            <p className="text-sm text-[var(--fg-muted)] mt-2">
              {total} {total === 1 ? 'запись' : total < 5 ? 'записи' : 'записей'}
            </p>
          </div>

          {/* Posts Grid */}
          {posts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post) => (
                <PostCard key={post.id} post={post as any} />
              ))}
            </div>
          ) : (
            <Card className="card-cyber p-12 text-center">
              <div className="corner-deco tl" />
              <div className="corner-deco tr" />
              <div className="corner-deco bl" />
              <div className="corner-deco br" />
              <FileText className="h-12 w-12 mx-auto mb-4 text-[var(--fg-muted)]" />
              <h3 className="text-lg font-display font-bold mb-2">Нет записей в этой категории</h3>
              <p className="text-[var(--fg-muted)]">
                Загляните позже!
              </p>
            </Card>
          )}

          <Pagination pagination={pagination} basePath={`/category/${slug}`} />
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
