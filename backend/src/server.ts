import app from './app.js'
import { env } from './config/env.js'
import { closePool } from './db/pool.js'

const server = app.listen(env.PORT, () => {
  console.log(`ATELIER API running at http://localhost:${env.PORT}`)
})

const shutdown = async (): Promise<void> => {
  server.close(async () => {
    await closePool()
    process.exit(0)
  })
}

process.on('SIGINT', () => void shutdown())
process.on('SIGTERM', () => void shutdown())
