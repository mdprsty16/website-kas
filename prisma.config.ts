import 'dotenv/config'
import { defineConfig } from 'prisma/config'

// Fallback untuk Docker build (prisma generate tidak connect ke DB)
const databaseUrl = process.env.DATABASE_URL || 'mysql://dummy:dummy@localhost:3306/dummy'

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts'
  },
  datasource: {
    url: databaseUrl,
  },
})