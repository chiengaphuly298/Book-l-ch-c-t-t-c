import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'
import { env } from './config/env.js'
import { errorHandler } from './middleware/errorHandler.js'
import authRouter from './routes/auth.routes.js'
import publicRouter from './routes/public.routes.js'
import availabilityRouter from './routes/availability.routes.js'
import bookingsRouter from './routes/bookings.routes.js'
import stylistRouter from './routes/stylist.routes.js'
import adminRouter from './routes/admin.routes.js'

const app = express()

app.use(helmet())
app.use(cors({ origin: env.FRONTEND_ORIGIN }))
app.use(express.json({ limit: '1mb' }))
app.use(morgan('dev'))

app.get('/api/health', (_request, response) => {
  response.json({ data: { status: 'ok', service: 'atelier-api' } })
})
app.use('/api/auth', authRouter)
app.use('/api', publicRouter)
app.use('/api/availability', availabilityRouter)
app.use('/api/bookings', bookingsRouter)
app.use('/api/stylist', stylistRouter)
app.use('/api/admin', adminRouter)

app.use(errorHandler)

export default app
