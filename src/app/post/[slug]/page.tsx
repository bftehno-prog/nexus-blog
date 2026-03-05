import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import { Header } from '@/components/blog/Header'
import { Footer } from '@/components/blog/Footer'
import { PostContent } from '@/components/blog/PostContent'
import { getBlogSettings, getCategories, getPostBySlug } from '@/lib/blog'

interface PostPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params
  const post = await getPostBySlug(slug)

  if (!post) {
    return { title: 'Запись не найдена' }
  }

  return {
    title: post.title,
    description: post.excerpt || post.content.slice(0, 160),
    openGraph: {
      title: post.seo?.ogTitle || post.title,
      description: post.seo?.ogDescription || post.excerpt,
      images: post.coverImage ? [post.coverImage] : post.seo?.ogImage ? [post.seo.ogImage] : [],
      type: 'article',
      publishedTime: post.publishedAt?.toISOString(),
      authors: [post.author.name || 'Аноним'],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.seo?.twitterTitle || post.title,
      description: post.seo?.twitterDescription || post.excerpt,
      images: post.coverImage ? [post.coverImage] : [],
    },
  }
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params
  const [post, settings, categories] = await Promise.all([
    getPostBySlug(slug),
    getBlogSettings(),
    getCategories()
  ])

  if (!post) {
    notFound()
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header siteName={settings.siteName} categories={categories} />

      <main className="flex-1 pt-24 pb-8">
        <div className="container mx-auto px-4">
          <PostContent post={post as any} />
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
