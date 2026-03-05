import { db } from '../src/lib/db'

async function main() {
  console.log('🔧 Creating default settings...')

  const settings = [
    { key: 'siteName', value: 'ANT', type: 'string' },
    { key: 'siteDescription', value: 'Art & Next Technology', type: 'string' },
    { key: 'template', value: 'cyberpunk', type: 'string' },
    { key: 'primaryColor', value: '#00ff41', type: 'string' },
    { key: 'accentColor', value: '#00d4ff', type: 'string' },
    { key: 'footerText', value: '', type: 'string' },
    { key: 'showHero', value: 'true', type: 'boolean' },
    { key: 'showFeatured', value: 'true', type: 'boolean' },
    { key: 'postsPerPage', value: '6', type: 'number' },
  ]

  for (const setting of settings) {
    await db.setting.upsert({
      where: { key: setting.key },
      update: { value: setting.value, type: setting.type },
      create: setting
    })
  }

  console.log('✅ Settings created')
}

main()
  .catch(console.error)
  .finally(() => db.$disconnect())
