import { Router } from 'express'
import { z } from 'zod'
import { pool } from '../db/pool.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { validateBody } from '../middleware/validate.js'
import type { BookingRecord, ServiceRecord, StylistRecord } from '../types/domain.js'
import { AppError, asyncHandler, parsePagination, sendData } from '../utils/http.js'

const router = Router()
router.use(requireAuth, requireRole('admin'))

const serviceSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(140).regex(/^[a-z0-9-]+$/),
  description: z.string().trim().max(1000).default(''),
  priceCents: z.number().int().positive(),
  durationMinutes: z.number().int().min(15).max(360),
  imageUrl: z.string().url().nullable().optional(),
  isActive: z.boolean().default(true),
})
const stylistSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().email(),
  phone: z.string().trim().min(9).max(24),
  bio: z.string().trim().max(1000).default(''),
  avatarUrl: z.string().url().nullable().optional(),
})
const adminStatusSchema = z.object({ status: z.enum(['pending', 'confirmed', 'completed', 'cancelled', 'no_show']) })

router.get('/stats', asyncHandler(async (request, response) => {
  const from = typeof request.query.from === 'string' ? request.query.from : new Date().toISOString().slice(0, 10)
  const to = typeof request.query.to === 'string' ? request.query.to : from
  const [kpiResult, trendResult] = await Promise.all([
    pool.query<{ revenue_cents: number; total_bookings: number; pending_bookings: number }>(
      `SELECT COALESCE(SUM(price_cents_snapshot) FILTER (WHERE status IN ('confirmed', 'completed')), 0)::int AS revenue_cents,
        COUNT(*)::int AS total_bookings, COUNT(*) FILTER (WHERE status = 'pending')::int AS pending_bookings
       FROM bookings WHERE starts_at >= $1::date AND starts_at < ($2::date + interval '1 day')`, [from, to],
    ),
    pool.query<{ label: string; bookings: number; revenue_cents: number }>(
      `SELECT to_char(date_trunc('day', starts_at), 'DD/MM') AS label, COUNT(*)::int AS bookings,
        COALESCE(SUM(price_cents_snapshot) FILTER (WHERE status IN ('confirmed', 'completed')), 0)::int AS revenue_cents
       FROM bookings WHERE starts_at >= ($1::date - interval '6 days') AND starts_at < ($2::date + interval '1 day')
       GROUP BY date_trunc('day', starts_at) ORDER BY date_trunc('day', starts_at)`, [from, to],
    ),
  ])
  const kpi = kpiResult.rows[0] ?? { revenue_cents: 0, total_bookings: 0, pending_bookings: 0 }
  sendData(response, {
    revenueCents: kpi.revenue_cents,
    totalBookings: kpi.total_bookings,
    pendingBookings: kpi.pending_bookings,
    trend: trendResult.rows.map((row) => ({ label: row.label, bookings: row.bookings, revenueCents: row.revenue_cents })),
  })
}))

router.get('/bookings', asyncHandler(async (request, response) => {
  const { page, pageSize, offset } = parsePagination(request)
  const search = typeof request.query.search === 'string' ? `%${request.query.search}%` : null
  const status = typeof request.query.status === 'string' ? request.query.status : null
  const from = typeof request.query.from === 'string' ? request.query.from : null
  const to = typeof request.query.to === 'string' ? request.query.to : null
  const result = await pool.query<BookingRecord & { total_count: number }>(
    `SELECT b.id, b.customer_id AS "customerId", cu.full_name AS "customerName", cu.phone AS "customerPhone",
      b.stylist_id AS "stylistId", su.full_name AS "stylistName", b.service_id AS "serviceId",
      b.service_name_snapshot AS "serviceName", b.price_cents_snapshot AS "priceCents", b.duration_minutes_snapshot AS "durationMinutes",
      b.starts_at AS "startsAt", b.ends_at AS "endsAt", b.status::text, b.notes, COUNT(*) OVER()::int AS total_count
     FROM bookings b JOIN users cu ON cu.id = b.customer_id JOIN stylists s ON s.id = b.stylist_id JOIN users su ON su.id = s.user_id
     WHERE ($1::text IS NULL OR cu.full_name ILIKE $1 OR su.full_name ILIKE $1 OR b.service_name_snapshot ILIKE $1)
       AND ($2::booking_status IS NULL OR b.status = $2::booking_status)
       AND ($3::date IS NULL OR b.starts_at >= $3::date) AND ($4::date IS NULL OR b.starts_at < ($4::date + interval '1 day'))
     ORDER BY b.starts_at DESC LIMIT $5 OFFSET $6`,
    [search, status, from, to, pageSize, offset],
  )
  sendData(response, { items: result.rows, total: result.rows[0]?.total_count ?? 0, page, pageSize })
}))

router.patch('/bookings/:id/status', validateBody(adminStatusSchema), asyncHandler(async (request, response) => {
  const { status } = request.body as z.infer<typeof adminStatusSchema>
  const result = await pool.query<BookingRecord>(
    `UPDATE bookings SET status = $1 WHERE id = $2
     RETURNING id, customer_id AS "customerId", stylist_id AS "stylistId", service_id AS "serviceId",
       service_name_snapshot AS "serviceName", price_cents_snapshot AS "priceCents", duration_minutes_snapshot AS "durationMinutes",
       starts_at AS "startsAt", ends_at AS "endsAt", status::text, notes`, [status, request.params.id],
  )
  if (!result.rows[0]) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy lịch hẹn.')
  sendData(response, result.rows[0])
}))

router.post('/services', validateBody(serviceSchema), asyncHandler(async (request, response) => {
  const body = request.body as z.infer<typeof serviceSchema>
  const result = await pool.query<ServiceRecord>(
    `INSERT INTO services (name, slug, description, price_cents, duration_minutes, image_url, is_active)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, name, slug, description, price_cents AS "priceCents", duration_minutes AS "durationMinutes", image_url AS "imageUrl", is_active AS "isActive"`,
    [body.name, body.slug, body.description, body.priceCents, body.durationMinutes, body.imageUrl ?? null, body.isActive],
  )
  sendData(response, result.rows[0], 201)
}))

router.patch('/services/:id', validateBody(serviceSchema.partial()), asyncHandler(async (request, response) => {
  const body = request.body as z.infer<typeof serviceSchema>
  const result = await pool.query<ServiceRecord>(
    `UPDATE services SET name = COALESCE($1, name), slug = COALESCE($2, slug), description = COALESCE($3, description),
      price_cents = COALESCE($4, price_cents), duration_minutes = COALESCE($5, duration_minutes), image_url = COALESCE($6, image_url),
      is_active = COALESCE($7, is_active), updated_at = now() WHERE id = $8
     RETURNING id, name, slug, description, price_cents AS "priceCents", duration_minutes AS "durationMinutes", image_url AS "imageUrl", is_active AS "isActive"`,
    [body.name ?? null, body.slug ?? null, body.description ?? null, body.priceCents ?? null, body.durationMinutes ?? null, body.imageUrl ?? null, body.isActive ?? null, request.params.id],
  )
  if (!result.rows[0]) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy dịch vụ.')
  sendData(response, result.rows[0])
}))

router.delete('/services/:id', asyncHandler(async (request, response) => {
  const result = await pool.query('UPDATE services SET is_active = false, updated_at = now() WHERE id = $1', [request.params.id])
  if (result.rowCount === 0) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy dịch vụ.')
  sendData(response, { id: request.params.id })
}))

router.post('/stylists', validateBody(stylistSchema), asyncHandler(async (request, response) => {
  const body = request.body as z.infer<typeof stylistSchema>
  const passwordHash = await (await import('bcryptjs')).hash('Stylist123!', 12)
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const userResult = await client.query<{ id: string }>(
      `INSERT INTO users (full_name, email, phone, password_hash, role) VALUES ($1, $2, $3, $4, 'stylist') RETURNING id`,
      [body.fullName, body.email.toLowerCase(), body.phone, passwordHash],
    )
    const user = userResult.rows[0]
    if (!user) throw new AppError(500, 'INTERNAL_ERROR', 'Không thể tạo tài khoản thợ.')
    const stylistResult = await client.query<StylistRecord>(
      `INSERT INTO stylists (user_id, bio, avatar_url) VALUES ($1, $2, $3)
       RETURNING id, user_id AS "userId", bio, avatar_url AS "avatarUrl", 5::float AS rating, 0 AS "reviewCount"`,
      [user.id, body.bio, body.avatarUrl ?? null],
    )
    const stylist = stylistResult.rows[0]
    if (!stylist) throw new AppError(500, 'INTERNAL_ERROR', 'Không thể tạo hồ sơ thợ.')
    await client.query(
      `INSERT INTO stylist_schedules (stylist_id, day_of_week, start_time, end_time, is_day_off)
       SELECT $1, day_of_week,
         CASE WHEN day_of_week = 0 THEN NULL ELSE '09:00'::time END,
         CASE WHEN day_of_week = 0 THEN NULL ELSE '19:00'::time END,
         day_of_week = 0
       FROM generate_series(0, 6) AS days(day_of_week)`,
      [stylist.id],
    )
    await client.query('COMMIT')
    sendData(response, { ...stylistResult.rows[0], fullName: body.fullName }, 201)
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}))

router.patch('/stylists/:id', validateBody(stylistSchema.partial()), asyncHandler(async (request, response) => {
  const body = request.body as z.infer<typeof stylistSchema>
  const result = await pool.query<StylistRecord>(
    `UPDATE stylists s SET bio = COALESCE($1, s.bio), avatar_url = COALESCE($2, s.avatar_url)
     FROM users u WHERE s.id = $3 AND u.id = s.user_id
     RETURNING s.id, s.user_id AS "userId", u.full_name AS "fullName", s.bio, s.avatar_url AS "avatarUrl", s.rating::float, s.review_count AS "reviewCount"`,
    [body.bio ?? null, body.avatarUrl ?? null, request.params.id],
  )
  if (!result.rows[0]) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy hồ sơ thợ.')
  if (body.fullName || body.email || body.phone) {
    await pool.query(
      `UPDATE users u SET full_name = COALESCE($1, u.full_name), email = COALESCE($2, u.email), phone = COALESCE($3, u.phone)
       FROM stylists s WHERE s.id = $4 AND s.user_id = u.id`, [body.fullName ?? null, body.email ?? null, body.phone ?? null, request.params.id],
    )
  }
  sendData(response, { ...result.rows[0], ...(body.fullName ? { fullName: body.fullName } : {}) })
}))

router.delete('/stylists/:id', asyncHandler(async (request, response) => {
  const result = await pool.query('DELETE FROM stylists WHERE id = $1', [request.params.id])
  if (result.rowCount === 0) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy hồ sơ thợ.')
  sendData(response, { id: request.params.id })
}))

export default router
