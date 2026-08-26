import { Router } from 'express'
import { z } from 'zod'
import { pool } from '../db/pool.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { validateBody } from '../middleware/validate.js'
import type { BookingRecord, ReviewRecord } from '../types/domain.js'
import { AppError, asyncHandler, sendData } from '../utils/http.js'
import { localClockMinutes } from '../utils/time.js'

const router = Router()
router.use(requireAuth)

const createBookingSchema = z.object({
  stylistId: z.string().uuid(),
  serviceId: z.string().uuid(),
  startsAt: z.string().datetime({ offset: true }),
  endsAt: z.string().datetime({ offset: true }),
  notes: z.string().trim().max(500).optional().nullable(),
})
const reviewSchema = z.object({ rating: z.number().int().min(1).max(5), comment: z.string().trim().max(1000).optional().nullable() })
const blockingStatuses = ['pending', 'confirmed']

const clockMinutes = (value: string): number => {
  const [hours, minutes] = value.split(':').map(Number)
  return (hours ?? 0) * 60 + (minutes ?? 0)
}

router.post('/', requireRole('customer'), validateBody(createBookingSchema), asyncHandler(async (request, response) => {
  const body = request.body as z.infer<typeof createBookingSchema>
  const startsAt = new Date(body.startsAt)
  const endsAt = new Date(body.endsAt)
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const serviceResult = await client.query<{ name: string; price_cents: number; duration_minutes: number }>(
      'SELECT name, price_cents, duration_minutes FROM services WHERE id = $1 AND is_active = true FOR SHARE',
      [body.serviceId],
    )
    const service = serviceResult.rows[0]
    if (!service) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy dịch vụ đang hoạt động.')
    const durationMinutes = Math.round((endsAt.getTime() - startsAt.getTime()) / 60_000)
    if (!Number.isFinite(startsAt.getTime()) || !Number.isFinite(endsAt.getTime()) || startsAt <= new Date() || durationMinutes !== service.duration_minutes) {
      throw new AppError(422, 'VALIDATION_ERROR', 'Khung giờ đặt lịch chưa hợp lệ.')
    }
    const scheduleResult = await client.query<{ start_time: string | null; end_time: string | null; is_day_off: boolean }>(
      `SELECT start_time::text, end_time::text, is_day_off
       FROM stylist_schedules
       WHERE stylist_id = $1 AND (specific_date = (($2::timestamptz AT TIME ZONE 'Asia/Ho_Chi_Minh')::date)
         OR (specific_date IS NULL AND day_of_week = EXTRACT(DOW FROM (($2::timestamptz AT TIME ZONE 'Asia/Ho_Chi_Minh')::date))))
       ORDER BY specific_date DESC NULLS LAST LIMIT 1`,
      [body.stylistId, body.startsAt],
    )
    const schedule = scheduleResult.rows[0]
    if (!schedule) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy lịch làm việc của thợ cắt.')
    if (schedule.is_day_off || !schedule.start_time || !schedule.end_time || localClockMinutes(startsAt) < clockMinutes(schedule.start_time) || localClockMinutes(endsAt) > clockMinutes(schedule.end_time)) {
      throw new AppError(409, 'INVALID_STATE', 'Khung giờ này nằm ngoài lịch làm việc của thợ cắt.')
    }
    const overlapResult = await client.query<{ id: string }>(
      `SELECT id FROM bookings WHERE stylist_id = $1 AND starts_at < $3 AND ends_at > $2
       AND status = ANY($4::booking_status[]) FOR UPDATE`,
      [body.stylistId, body.startsAt, body.endsAt, blockingStatuses],
    )
    if (overlapResult.rows[0]) throw new AppError(409, 'BOOKING_CONFLICT', 'Khung giờ vừa được người khác đặt, vui lòng chọn giờ khác.')
    const bookingResult = await client.query<BookingRecord>(
      `INSERT INTO bookings (customer_id, stylist_id, service_id, service_name_snapshot, price_cents_snapshot,
        duration_minutes_snapshot, starts_at, ends_at, notes, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'pending')
       RETURNING id, customer_id AS "customerId", stylist_id AS "stylistId", service_id AS "serviceId",
        service_name_snapshot AS "serviceName", price_cents_snapshot AS "priceCents", duration_minutes_snapshot AS "durationMinutes",
        starts_at AS "startsAt", ends_at AS "endsAt", status::text, notes`,
      [request.user?.id, body.stylistId, body.serviceId, service.name, service.price_cents, service.duration_minutes, body.startsAt, body.endsAt, body.notes ?? null],
    )
    await client.query('COMMIT')
    sendData(response, bookingResult.rows[0], 201)
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}))

router.get('/me', requireRole('customer'), asyncHandler(async (request, response) => {
  const status = typeof request.query.status === 'string' ? request.query.status : null
  const result = await pool.query<BookingRecord>(
    `SELECT b.id, b.customer_id AS "customerId", cu.full_name AS "customerName", cu.phone AS "customerPhone",
      b.stylist_id AS "stylistId", su.full_name AS "stylistName", b.service_id AS "serviceId",
      b.service_name_snapshot AS "serviceName", b.price_cents_snapshot AS "priceCents", b.duration_minutes_snapshot AS "durationMinutes",
      b.starts_at AS "startsAt", b.ends_at AS "endsAt", b.status::text, b.notes,
      CASE WHEN r.id IS NULL THEN NULL ELSE json_build_object('id', r.id, 'bookingId', r.booking_id, 'rating', r.rating,
        'comment', r.comment, 'createdAt', r.created_at) END AS review
     FROM bookings b JOIN users cu ON cu.id = b.customer_id JOIN stylists s ON s.id = b.stylist_id
      JOIN users su ON su.id = s.user_id LEFT JOIN reviews r ON r.booking_id = b.id
     WHERE b.customer_id = $1 AND ($2::booking_status IS NULL OR b.status = $2::booking_status)
     ORDER BY b.starts_at DESC`,
    [request.user?.id, status],
  )
  sendData(response, result.rows)
}))

router.get('/:id', asyncHandler(async (request, response) => {
  const result = await pool.query<BookingRecord>(
    `SELECT b.id, b.customer_id AS "customerId", cu.full_name AS "customerName", cu.phone AS "customerPhone",
      b.stylist_id AS "stylistId", su.full_name AS "stylistName", b.service_id AS "serviceId",
      b.service_name_snapshot AS "serviceName", b.price_cents_snapshot AS "priceCents", b.duration_minutes_snapshot AS "durationMinutes",
      b.starts_at AS "startsAt", b.ends_at AS "endsAt", b.status::text, b.notes,
      CASE WHEN r.id IS NULL THEN NULL ELSE json_build_object('id', r.id, 'bookingId', r.booking_id, 'rating', r.rating,
        'comment', r.comment, 'createdAt', r.created_at) END AS review
     FROM bookings b JOIN users cu ON cu.id = b.customer_id JOIN stylists s ON s.id = b.stylist_id
      JOIN users su ON su.id = s.user_id LEFT JOIN reviews r ON r.booking_id = b.id
     WHERE b.id = $1 AND (b.customer_id = $2 OR su.id = $2)`,
    [request.params.id, request.user?.id],
  )
  const booking = result.rows[0]
  if (!booking) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy lịch hẹn.')
  sendData(response, booking)
}))

router.patch('/:id/cancel', requireRole('customer'), asyncHandler(async (request, response) => {
  const result = await pool.query<BookingRecord>(
    `UPDATE bookings SET status = 'cancelled'
     WHERE id = $1 AND customer_id = $2 AND status IN ('pending', 'confirmed') AND starts_at > now()
     RETURNING id, customer_id AS "customerId", stylist_id AS "stylistId", service_id AS "serviceId",
       service_name_snapshot AS "serviceName", price_cents_snapshot AS "priceCents", duration_minutes_snapshot AS "durationMinutes",
       starts_at AS "startsAt", ends_at AS "endsAt", status::text, notes`,
    [request.params.id, request.user?.id],
  )
  const booking = result.rows[0]
  if (!booking) throw new AppError(409, 'INVALID_STATE', 'Lịch hẹn không thể hủy ở trạng thái hiện tại.')
  sendData(response, booking)
}))

router.post('/:id/review', requireRole('customer'), validateBody(reviewSchema), asyncHandler(async (request, response) => {
  const body = request.body as z.infer<typeof reviewSchema>
  const result = await pool.query<ReviewRecord>(
    `INSERT INTO reviews (booking_id, rating, comment)
     SELECT b.id, $1, $2 FROM bookings b
     WHERE b.id = $3 AND b.customer_id = $4 AND b.status = 'completed'
       AND NOT EXISTS (SELECT 1 FROM reviews r WHERE r.booking_id = b.id)
     RETURNING id, booking_id AS "bookingId", rating, comment, created_at AS "createdAt"`,
    [body.rating, body.comment ?? null, request.params.id, request.user?.id],
  )
  const review = result.rows[0]
  if (!review) throw new AppError(409, 'INVALID_STATE', 'Lịch hẹn chưa hoàn thành hoặc đã được đánh giá.')
  sendData(response, review, 201)
}))

export default router
