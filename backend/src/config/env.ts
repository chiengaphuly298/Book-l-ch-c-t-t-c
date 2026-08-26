import 'dotenv/config'
import { z } from 'zod'

const environmentSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1).default('postgresql://atelier:atelier_dev_password@localhost:5432/atelier'),
  JWT_SECRET: z.string().min(16).default('atelier-local-development-secret-change-me'),
  FRONTEND_ORIGIN: z.string().url().default('http://localhost:5173'),
})

export const env = environmentSchema.parse({
  PORT: process.env.PORT,
  DATABASE_URL: process.env.DATABASE_URL,
  JWT_SECRET: process.env.JWT_SECRET,
  FRONTEND_ORIGIN: process.env.FRONTEND_ORIGIN,
})
