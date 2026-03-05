import Link from 'next/link'
import { TrendingUp, Tag, Folder } from 'lucide-react'

interface SidebarProps {
  categories: Array<{
    id: string
    name: string
    slug: string
    color: string
    _count: { posts: number }
  }>
  tags: Array<{
    id: string
    name: string
    slug: string
    _count: { posts: number }
  }>
  recentPosts: Array<{
    id: string
    title: string
    slug: string
    publishedAt: Date | null
  }>
}

export function Sidebar({ categories, tags, recentPosts }: SidebarProps) {
  return (
    <aside className="space-y-6">
      {/* Recent Posts */}
      <div className="card-cyber">
        <div className="corner-deco tl" />
        <div className="corner-deco tr" />
        <div className="corner-deco bl" />
        <div className="corner-deco br" />
        
        <h3 className="font-display text-sm font-bold mb-4 flex items-center gap-2 text-[var(--accent)]">
          <TrendingUp className="h-4 w-4" />
          Свежие записи
        </h3>
        {recentPosts.length === 0 ? (
          <p className="text-sm text-[var(--fg-muted)]">Нет записей</p>
        ) : (
          <ul className="space-y-3">
            {recentPosts.map((post) => (
              <li key={post.id}>
                <Link
                  href={`/post/${post.slug}`}
                  className="text-sm text-[var(--fg-muted)] hover:text-[var(--accent)] transition-colors line-clamp-2 block"
                >
                  {post.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Categories */}
      <div className="card-cyber">
        <div className="corner-deco tl" />
        <div className="corner-deco tr" />
        <div className="corner-deco bl" />
        <div className="corner-deco br" />
        
        <h3 className="font-display text-sm font-bold mb-4 flex items-center gap-2 text-[var(--accent)]">
          <Folder className="h-4 w-4" />
          Категории
        </h3>
        {categories.length === 0 ? (
          <p className="text-sm text-[var(--fg-muted)]">Нет категорий</p>
        ) : (
          <ul className="space-y-2">
            {categories.map((category) => (
              <li key={category.id}>
                <Link
                  href={`/category/${category.slug}`}
                  className="flex items-center justify-between text-sm text-[var(--fg-muted)] hover:text-[var(--accent)] transition-colors group"
                >
                  <span className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full transition-all group-hover:scale-125"
                      style={{ backgroundColor: category.color, boxShadow: `0 0 8px ${category.color}` }}
                    />
                    {category.name}
                  </span>
                  <span className="tag-cyber text-xs">
                    {category._count.posts}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Tags */}
      <div className="card-cyber">
        <div className="corner-deco tl" />
        <div className="corner-deco tr" />
        <div className="corner-deco bl" />
        <div className="corner-deco br" />
        
        <h3 className="font-display text-sm font-bold mb-4 flex items-center gap-2 text-[var(--accent)]">
          <Tag className="h-4 w-4" />
          Теги
        </h3>
        {tags.length === 0 ? (
          <p className="text-sm text-[var(--fg-muted)]">Нет тегов</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Link key={tag.id} href={`/tag/${tag.slug}`}>
                <span className="tag-cyber hover:bg-[var(--accent)] hover:text-[var(--bg)]">
                  #{tag.name}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </aside>
  )
}
