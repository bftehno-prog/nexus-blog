import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Create default admin user
  const admin = await prisma.user.upsert({
    where: { email: 'admin@nexus.local' },
    update: {},
    create: {
      email: 'admin@nexus.local',
      name: 'Админ',
      role: 'ADMIN',
      bio: 'Администратор блога NEXUS',
    },
  })

  console.log('Created admin user:', admin.email)

  // Create categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'technology' },
      update: { name: 'Технологии' },
      create: {
        name: 'Технологии',
        slug: 'technology',
        color: '#00ff41',
        description: 'Новости и обзоры технологий',
      },
    }),
    prisma.category.upsert({
      where: { slug: 'code' },
      update: { name: 'Код' },
      create: {
        name: 'Код',
        slug: 'code',
        color: '#00ffff',
        description: 'Программирование и разработка',
      },
    }),
    prisma.category.upsert({
      where: { slug: 'design' },
      update: { name: 'Дизайн' },
      create: {
        name: 'Дизайн',
        slug: 'design',
        color: '#ff00ff',
        description: 'UI/UX дизайн и визуальные тренды',
      },
    }),
    prisma.category.upsert({
      where: { slug: 'ai' },
      update: { name: 'AI' },
      create: {
        name: 'AI',
        slug: 'ai',
        color: '#ffff00',
        description: 'Искусственный интеллект и машинное обучение',
      },
    }),
  ])

  console.log('Created categories:', categories.length)

  // Create tags
  const tags = await Promise.all([
    prisma.tag.upsert({
      where: { slug: 'javascript' },
      update: {},
      create: { name: 'JavaScript', slug: 'javascript' },
    }),
    prisma.tag.upsert({
      where: { slug: 'typescript' },
      update: {},
      create: { name: 'TypeScript', slug: 'typescript' },
    }),
    prisma.tag.upsert({
      where: { slug: 'react' },
      update: {},
      create: { name: 'React', slug: 'react' },
    }),
    prisma.tag.upsert({
      where: { slug: 'nextjs' },
      update: {},
      create: { name: 'Next.js', slug: 'nextjs' },
    }),
    prisma.tag.upsert({
      where: { slug: 'neural-networks' },
      update: {},
      create: { name: 'Нейросети', slug: 'neural-networks' },
    }),
    prisma.tag.upsert({
      where: { slug: 'webdev' },
      update: {},
      create: { name: 'WebDev', slug: 'webdev' },
    }),
  ])

  console.log('Created tags:', tags.length)

  // Create sample posts
  const posts = [
    {
      title: 'Добро пожаловать в NEXUS',
      slug: 'welcome-to-nexus',
      excerpt: 'Первый пост в нашем киберпанк блоге. Узнайте о наших планах и возможностях.',
      content: `# Добро пожаловать в NEXUS

Это первый пост в нашем киберпанк блоге. Мы рады приветствовать вас!

## О блоге

NEXUS — это пространство для тех, кто увлечён технологиями, кодом и цифровым будущим.

### Что вас ждёт

- **Технологические обзоры** — свежие новости из мира IT
- **Туториалы** — пошаговые руководства по разработке
- **Мнения** — авторские колонки и аналитика

\`\`\`javascript
const greeting = "Добро пожаловать в цифровое будущее!";
console.log(greeting);
\`\`\`

> "Будущее уже наступило — просто оно ещё неравномерно распределено." — Уильям Гибсон

Оставайтесь с нами!`,
      status: 'PUBLISHED',
      featured: true,
      categoryId: categories[0].id,
      authorId: admin.id,
      publishedAt: new Date(),
    },
    {
      title: 'Введение в TypeScript для начинающих',
      slug: 'typescript-introduction',
      excerpt: 'Изучаем основы TypeScript: типы, интерфейсы и преимущества статической типизации.',
      content: `# Введение в TypeScript

TypeScript — это надмножество JavaScript, добавляющее статическую типизацию.

## Зачем нужен TypeScript?

1. **Раннее обнаружение ошибок** — типы помогают найти баги на этапе компиляции
2. **Лучшая поддержка IDE** — автодополнение и рефакторинг
3. **Улучшенная читаемость кода** — типы служат документацией

## Основные типы

\`\`\`typescript
// Примитивные типы
let name: string = "NEXUS";
let version: number = 2.0;
let isActive: boolean = true;

// Массивы
let tags: string[] = ["typescript", "javascript"];
let numbers: Array<number> = [1, 2, 3];

// Объекты
interface Post {
  id: string;
  title: string;
  content: string;
  publishedAt?: Date;
}

function createPost(post: Post): Post {
  return {
    ...post,
    id: crypto.randomUUID(),
  };
}
\`\`\`

## Заключение

TypeScript — мощный инструмент для современной разработки.`,
      status: 'PUBLISHED',
      featured: false,
      categoryId: categories[1].id,
      authorId: admin.id,
      publishedAt: new Date(Date.now() - 86400000), // Yesterday
    },
    {
      title: 'Тренды AI в 2024 году',
      slug: 'ai-trends-2024',
      excerpt: 'Обзор ключевых направлений развития искусственного интеллекта.',
      content: `# Тренды AI в 2024 году

Искусственный интеллект продолжает трансформировать индустрию.

## Ключевые направления

### 1. Генеративные модели

GPT-4, Claude и другие LLM меняют подход к созданию контента.

### 2. Мультимодальный AI

Модели, работающие с текстом, изображениями и видео одновременно.

### 3. Агентные системы

AI-агенты, способные выполнять сложные цепочки действий.

\`\`\`python
# Пример использования API
import openai

response = openai.ChatCompletion.create(
    model="gpt-4",
    messages=[
        {"role": "user", "content": "Расскажи о будущем AI"}
    ]
)
\`\`\`

## Что дальше?

Скорость развития AI поражает. Следите за обновлениями!`,
      status: 'PUBLISHED',
      featured: true,
      categoryId: categories[3].id,
      authorId: admin.id,
      publishedAt: new Date(Date.now() - 172800000), // 2 days ago
    },
  ]

  for (const postData of posts) {
    const existingPost = await prisma.post.findUnique({
      where: { slug: postData.slug },
    })

    if (!existingPost) {
      await prisma.post.create({
        data: postData,
      })
      console.log('Created post:', postData.title)
    }
  }

  console.log('Seed completed!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
