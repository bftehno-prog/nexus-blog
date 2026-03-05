import { Suspense } from 'react'
import Link from 'next/link'
import { Plus, FileText, Settings, Zap } from 'lucide-react'
import { Header } from '@/components/blog/Header'
import { Footer } from '@/components/blog/Footer'
import { PostCard } from '@/components/blog/PostCard'
import { Sidebar } from '@/components/blog/Sidebar'
import { Pagination } from '@/components/blog/Pagination'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollReveal } from '@/components/effects/ScrollReveal'
import { AnimatedCounter } from '@/components/effects/AnimatedCounter'
import { HeroAnimated } from '@/components/effects/HeroAnimated'
import { Greeting } from '@/components/blog/Greeting'
import { getBlogSettings, getCategories, getTags, getRecentPosts, getPublishedPosts } from '@/lib/blog'
import { db } from '@/lib/db'

export const dynamic = 'force-dynamic'

// Get menu items from database
async function getMenuItems() {
  const items = await db.menuItem.findMany({
    where: { parentId: null },
    include: {
      children: {
        orderBy: { order: 'asc' }
      }
    },
    orderBy: { order: 'asc' }
  })
  return items
}

function PostsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="card-cyber">
          <Skeleton className="aspect-video rounded-t-lg bg-[var(--bg-secondary)]" />
          <div className="space-y-3 mt-4">
            <Skeleton className="h-4 w-20 bg-[var(--bg-secondary)]" />
            <Skeleton className="h-6 w-full bg-[var(--bg-secondary)]" />
            <Skeleton className="h-4 w-3/4 bg-[var(--bg-secondary)]" />
          </div>
        </div>
      ))}
    </div>
  )
}

async function initializeDefaultData() {
  const postsCount = await db.post.count()
  if (postsCount > 0) return

  const user = await db.user.upsert({
    where: { email: 'admin@nexus.local' },
    update: {},
    create: {
      email: 'admin@nexus.local',
      name: 'Админ',
      role: 'ADMIN'
    }
  })

  const categories = await Promise.all([
    db.category.upsert({
      where: { slug: 'tehnologii' },
      update: {},
      create: {
        name: 'Технологии',
        slug: 'tehnologii',
        description: 'Статьи о технологиях',
        color: '#00ff41'
      }
    }),
    db.category.upsert({
      where: { slug: 'kod' },
      update: {},
      create: {
        name: 'Код',
        slug: 'kod',
        description: 'Программирование и разработка',
        color: '#00ffff'
      }
    }),
    db.category.upsert({
      where: { slug: 'dizain' },
      update: {},
      create: {
        name: 'Дизайн',
        slug: 'dizain',
        description: 'Веб-дизайн и UI/UX',
        color: '#ff00ff'
      }
    }),
    db.category.upsert({
      where: { slug: 'ai' },
      update: {},
      create: {
        name: 'AI',
        slug: 'ai',
        description: 'Искусственный интеллект',
        color: '#ffff00'
      }
    })
  ])

  const tags = await Promise.all([
    db.tag.upsert({ where: { slug: 'javascript' }, update: {}, create: { name: 'JavaScript', slug: 'javascript' } }),
    db.tag.upsert({ where: { slug: 'react' }, update: {}, create: { name: 'React', slug: 'react' } }),
    db.tag.upsert({ where: { slug: 'nextjs' }, update: {}, create: { name: 'Next.js', slug: 'nextjs' } }),
    db.tag.upsert({ where: { slug: 'typescript' }, update: {}, create: { name: 'TypeScript', slug: 'typescript' } }),
    db.tag.upsert({ where: { slug: 'python' }, update: {}, create: { name: 'Python', slug: 'python' } }),
    db.tag.upsert({ where: { slug: 'neironka' }, update: {}, create: { name: 'Нейронки', slug: 'neironka' } })
  ])

  const samplePosts = [
    {
      title: 'Нейронные сети: Эволюция машинного обучения',
      slug: 'neironka-evolyutsiya',
      excerpt: 'Глубокое погружение в архитектуру трансформеров и их влияние на современные AI-системы.',
      content: `# Нейронные сети: Эволюция машинного обучения

Глубокое погружение в архитектуру трансформеров и их влияние на современные AI-системы.

## Что такое трансформеры?

Трансформеры — это архитектура нейронных сетей, которая произвела революцию в области обработки естественного языка.

\`\`\`python
import torch
from transformers import AutoModel

model = AutoModel.from_pretrained("bert-base-uncased")
# Будущее уже здесь
\`\`\`

## Ключевые преимущества

- Параллельная обработка данных
- Механизм внимания (Attention)
- Масштабируемость

## Заключение

Трансформеры изменили всё.
`,
      status: 'PUBLISHED',
      featured: true,
      categoryId: categories[3].id,
      tagIds: [tags[5].id, tags[4].id],
      authorId: user.id,
      publishedAt: new Date()
    },
    {
      title: 'Next.js 16: Новая эра веб-разработки',
      slug: 'nextjs-16-novaya-era',
      excerpt: 'Обзор новых возможностей Next.js 16: Server Components, App Router и многое другое.',
      content: `# Next.js 16: Новая эра веб-разработки

Обзор новых возможностей Next.js 16.

## Server Components

Компоненты, которые рендерятся на сервере по умолчанию:

\`\`\`tsx
export default async function Page() {
  const data = await fetch('/api/posts')
  return <Posts data={data} />
}
\`\`\`

## Преимущества

- Быстрая загрузка
- SEO-оптимизация
- Меньше JavaScript на клиенте
`,
      status: 'PUBLISHED',
      featured: true,
      categoryId: categories[1].id,
      tagIds: [tags[1].id, tags[2].id, tags[3].id],
      authorId: user.id,
      publishedAt: new Date(Date.now() - 86400000)
    },
    {
      title: 'TypeScript Best Practices',
      slug: 'typescript-best-practices',
      excerpt: 'Лучшие практики TypeScript для написания чистого и безопасного кода.',
      content: `# TypeScript Best Practices

Лучшие практики для написания чистого кода.

## Используйте строгий режим

\`\`\`json
{
  "compilerOptions": {
    "strict": true
  }
}
\`\`\`

## Предпочитайте интерфейсы

\`\`\`ts
interface User {
  id: string
  name: string
}
\`\`\`
`,
      status: 'PUBLISHED',
      featured: false,
      categoryId: categories[1].id,
      tagIds: [tags[3].id],
      authorId: user.id,
      publishedAt: new Date(Date.now() - 172800000)
    },
    {
      title: 'Киберпанк дизайн в 2024',
      slug: 'kiberpank-dizain-2024',
      excerpt: 'Почему тёмные темы и неоновые акценты становятся трендом веб-дизайна.',
      content: `# Киберпанк дизайн в 2024

Неоновые акценты и тёмные темы захватывают веб.

## Ключевые элементы

- Тёмный фон
- Яркие неоновые акценты
- Glitch эффекты
- Монопространственные шрифты
`,
      status: 'PUBLISHED',
      featured: false,
      categoryId: categories[2].id,
      tagIds: [],
      authorId: user.id,
      publishedAt: new Date(Date.now() - 259200000)
    }
  ]

  for (const post of samplePosts) {
    await db.post.create({
      data: {
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        content: post.content,
        status: post.status as any,
        featured: post.featured,
        categoryId: post.categoryId,
        authorId: post.authorId,
        publishedAt: post.publishedAt,
        tags: {
          create: post.tagIds.map(tagId => ({ tagId }))
        }
      }
    })
  }
}

export default async function Home({
  searchParams
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const params = await searchParams
  const page = parseInt(params.page || '1')

  await initializeDefaultData()

  const [settings, { posts, pagination }, categories, tags, recentPosts, menuItems] = await Promise.all([
    getBlogSettings(),
    getPublishedPosts(page, 9),
    getCategories(),
    getTags(),
    getRecentPosts(5),
    getMenuItems()
  ])

  const featuredPosts = posts.filter(p => p.featured)
  const regularPosts = posts.filter(p => !p.featured)

  return (
    <div className="min-h-screen flex flex-col">
      <Header siteName={settings.siteName} categories={categories} menuItems={menuItems as any} />

      <main className="flex-1 pt-24 pb-8">
        {/* Hero Section */}
        <section className="container mx-auto px-4 mb-12 text-center">
          {/* Greeting */}
          <Greeting />
          
          <HeroAnimated
            tag={
              <div className="mb-4">
                <span className="tag-cyber">Система онлайн</span>
              </div>
            }
            title={
              <h1 className="font-display text-4xl md:text-6xl font-bold mb-4 glitch" data-text="DIGITAL FRONTIER">
                DIGITAL<br />
                <span className="text-[var(--accent)] neon-title">FRONTIER</span>
              </h1>
            }
            description={
              <p className="text-lg text-[var(--fg)] opacity-80 max-w-2xl mx-auto mb-6 leading-relaxed">
                Добро пожаловать в цифровую бездну. Здесь технологии встречаются с творчеством,
                а код становится искусством<span className="typing-cursor" />
              </p>
            }
            buttons={
              <div className="flex flex-wrap justify-center gap-4 mb-12">
                <Link href="/admin/posts/new">
                  <Button className="btn-cyber">
                    <Plus className="h-4 w-4 mr-2" />
                    Новый пост
                  </Button>
                </Link>
                <Link href="/admin">
                  <Button className="btn-cyber" style={{ borderColor: 'var(--fg-muted)', color: 'var(--fg-muted)' }}>
                    <Settings className="h-4 w-4 mr-2" />
                    Админ
                  </Button>
                </Link>
              </div>
            }
            stats={
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
                <ScrollReveal delay={0}>
                  <div className="text-center">
                    <AnimatedCounter value={posts.length} />
                    <div className="stat-label">Статей</div>
                  </div>
                </ScrollReveal>
                <ScrollReveal delay={100}>
                  <div className="text-center">
                    <AnimatedCounter value={categories.length} />
                    <div className="stat-label">Категорий</div>
                  </div>
                </ScrollReveal>
                <ScrollReveal delay={200}>
                  <div className="text-center">
                    <AnimatedCounter value={tags.length} />
                    <div className="stat-label">Тегов</div>
                  </div>
                </ScrollReveal>
                <ScrollReveal delay={300}>
                  <div className="text-center">
                    <div className="stat-number">∞</div>
                    <div className="stat-label">Возможностей</div>
                  </div>
                </ScrollReveal>
              </div>
            }
          />
        </section>

        {/* Content Grid */}
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Posts */}
            <div className="lg:col-span-3">
              {/* Featured Posts */}
              {page === 1 && featuredPosts.length > 0 && (
                <section className="mb-8">
                  <div className="section-divider">
                    <h2 className="font-display text-xl font-bold whitespace-nowrap">
                      <span className="text-[var(--accent)]">★</span> Избранное
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {featuredPosts.map((post, index) => (
                      <ScrollReveal key={post.id} delay={index * 100}>
                        <PostCard post={post as any} featured={featuredPosts.length === 1} />
                      </ScrollReveal>
                    ))}
                  </div>
                </section>
              )}

              {/* Regular Posts */}
              <section>
                {page > 1 && (
                  <div className="section-divider mb-6">
                    <h2 className="font-display text-xl font-bold">Все записи</h2>
                  </div>
                )}
                <Suspense fallback={<PostsSkeleton />}>
                  {regularPosts.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {regularPosts.map((post, index) => (
                        <ScrollReveal key={post.id} delay={index * 50}>
                          <PostCard post={post as any} />
                        </ScrollReveal>
                      ))}
                    </div>
                  ) : posts.length === 0 ? (
                    <div className="card-cyber p-12 text-center">
                      <div className="corner-deco tl" />
                      <div className="corner-deco tr" />
                      <div className="corner-deco bl" />
                      <div className="corner-deco br" />
                      <FileText className="h-12 w-12 mx-auto mb-4 text-[var(--fg-muted)]" />
                      <h3 className="text-lg font-display font-bold mb-2">Нет записей</h3>
                      <p className="text-[var(--fg-muted)] mb-4">
                        Создайте первую запись для блога!
                      </p>
                      <Link href="/admin/posts/new">
                        <Button className="btn-cyber">
                          <Plus className="h-4 w-4 mr-2" />
                          Создать пост
                        </Button>
                      </Link>
                    </div>
                  ) : null}
                </Suspense>
              </section>

              <Pagination pagination={pagination} basePath="/" />
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <Sidebar
                categories={categories}
                tags={tags}
                recentPosts={recentPosts}
              />
            </div>
          </div>
        </div>
      </main>

      <Footer
        siteName={settings.siteName}
        footerText={settings.footerText}
        socialLinks={settings.socialLinks}
        categories={categories}
        subscription={settings.subscription}
      />
    </div>
  )
}

