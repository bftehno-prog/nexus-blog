import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import { Header } from '@/components/blog/Header'
import { Footer } from '@/components/blog/Footer'
import { PostCard } from '@/components/blog/PostCard'
import { Pagination } from '@/components/blog/Pagination'
import { Card } from '@/components/ui/card'
import { FileText, Tag } from 'lucide-react'
import { db } from '@/lib/db'
import { getBlogSettings, getCategories } from '@/lib/blog'

interface TagPageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ page?: string }>
}

export async function generateMetadata({ params }: TagPageProps): Promise<Metadata> {
  const { slug } = await params
  const tag = await db.tag.findUnique({ where: { slug } })

  if (!tag) {
    return { title: 'Тег не найден' }
  }

  return {
    title: `#${tag.name} - Записи`,
    description: `Записи с тегом ${tag.name}`,
  }
}

export default async function TagPage({ params, searchParams }: TagPageProps) {
  const [{ slug }, queryParams] = await Promise.all([params, searchParams])
  const page = parseInt(queryParams.page || '1')
  const perPage = 9

  const [tag, settings, categories] = await Promise.all([
    db.tag.findUnique({ where: { slug } }),
    getBlogSettings(),
    getCategories()
  ])

  if (!tag) {
    notFound()
  }

  const skip = (page - 1) * perPage

  const [postTags, total] = await Promise.all([
    db.postTag.findMany({
      where: { tagId: tag.id, post: { status: 'PUBLISHED' } },
      include: {
        post: {
          include: {
            author: { select: { id: true, name: true, email: true, avatar: true } },
            category: { select: { id: true, name: true, slug: true, color: true } },
            tags: { include: { tag: { select: { id: true, name: true, slug: true } } } },
            _count: { select: { comments: { where: { status: 'APPROVED' } } } }
          }
        }
      },
      orderBy: { post: { publishedAt: 'desc' } },
      skip,
      take: perPage
    }),
    db.postTag.count({ where: { tagId: tag.id, post: { status: 'PUBLISHED' } } })
  ])

  const posts = postTags.map(pt => pt.post)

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
          {/* Tag Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <Tag className="h-6 w-6 text-[var(--accent)]" />
              <h1 className="font-display text-3xl font-bold">#{tag.name}</h1>
            </div>
            <p className="text-sm text-[var(--fg-muted)]">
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
              <h3 className="text-lg font-display font-bold mb-2">Нет записей с этим тегом</h3>
              <p className="text-[var(--fg-muted)]">
                Загляните позже!
              </p>
            </Card>
          )}

          <Pagination pagination={pagination} basePath={`/tag/${slug}`} />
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
