import { db } from '../src/lib/db'
import bcrypt from 'bcryptjs'

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 10)
  
  const user = await db.user.upsert({
    where: { email: 'admin@nexus.local' },
    update: {
      password: hashedPassword,
      role: 'ADMIN'
    },
    create: {
      email: 'admin@nexus.local',
      name: 'Admin',
      password: hashedPassword,
      role: 'ADMIN'
    }
  })
  
  console.log('✅ Admin user created/updated')
  console.log('📧 Email:', user.email)
  console.log('🔑 Password: admin123')
}

main().catch(console.error).finally(() => db.$disconnect())
