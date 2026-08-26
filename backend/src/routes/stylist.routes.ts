import { Router } from 'express'
import { z } from 'zod'
import { pool } from '../db/pool.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { validateBody } from '../middleware/validate.js'
import type { BookingRecord, ScheduleRuleRecord } from '../types/domain.js'
import { AppError, asyncHandler, sendData } from '../utils/http.js'

const router = Router()
router.use(requireAuth, requireRole('stylist'))

const statusSchema = z.object({ status: z.enum(['confirmed', 'cancelled', 'completed', 'no_show']) })
const scheduleRuleSchema = z.object({
  id: z.string().uuid().optional(),
  dayOfWeek: z.number().int().min(0).max(6).nullable(),
  specificDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  startTime: z.string().regex(/^\d{2}:\d{2}$/).nullable(),
  endTime: z.string().regex(/^\d{2}:\d{2}$/).nullable(),
  isDayOff: z.boolean(),
}).refine((value) => (value.dayOfWeek === null) !== (value.specificDate === null), 'Chỉ chọn ngày trong tuần hoặc ngày cụ thể.')
  .refine((value) => value.isDayOff || (value.startTime !== null && value.endTime !== null && value.startTime < value.endTime), 'Giờ làm việc chưa hợp lệ.')
const scheduleSchema = z.object({ rules: z.array(scheduleRuleSchema).max(100) })

const getStylistId = async (userId: string): Promise<string> => {
  const result = await pool.query<{ id: string }>('SELECT id FROM stylists WHERE user_id = $1', [userId])
  const stylist = result.rows[0]
  if (!stylist) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy hồ sơ thợ cắt.')
  return stylist.id
}

router.get('/bookings', asyncHandler(async (request, response) => {
  const stylistId = await getStylistId(request.user?.id ?? '')
  const from = typeof request.query.from === 'string' ? request.query.from : new Date().toISOString().slice(0, 10)
  const to = typeof request.query.to === 'string' ? request.query.to : from
  const result = await pool.query<BookingRecord>(
    `SELECT b.id, b.customer_id AS "customerId", cu.full_name AS "customerName", cu.phone AS "customerPhone",
      b.stylist_id AS "stylistId", su.full_name AS "stylistName", b.service_id AS "serviceId",
      b.service_name_snapshot AS "serviceName", b.price_cents_snapshot AS "priceCents", b.duration_minutes_snapshot AS "durationMinutes",
      b.starts_at AS "startsAt", b.ends_at AS "endsAt", b.status::text, b.notes,
      CASE WHEN r.id IS NULL THEN NULL ELSE json_build_object('id', r.id, 'bookingId', r.booking_id, 'rating', r.rating,
        'comment', r.comment, 'createdAt', r.created_at) END AS review
     FROM bookings b JOIN users cu ON cu.id = b.customer_id JOIN stylists s ON s.id = b.stylist_id
      JOIN users su ON su.id = s.user_id LEFT JOIN reviews r ON r.booking_id = b.id
     WHERE b.stylist_id = $1 AND b.starts_at >= $2::date AND b.starts_at < ($3::date + interval '1 day')
     ORDER BY b.starts_at ASC`,
    [stylistId, from, to],
  )
  sendData(response, result.rows)
}))

router.patch('/bookings/:id/status', validateBody(statusSchema), asyncHandler(async (request, response) => {
  const stylistId = await getStylistId(request.user?.id ?? '')
  const { status } = request.body as z.infer<typeof statusSchema>
  const result = await pool.query<BookingRecord>('SELECT status::text FROM bookings WHERE id = $1 AND stylist_id = $2', [request.params.id, stylistId])
  const booking = result.rows[0]
  if (!booking) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy lịch hẹn.')
  const allowed: Record<string, string[]> = {
    pending: ['confirmed', 'cancelled'],
    confirmed: ['completed', 'no_show', 'cancelled'],
    completed: [],
    cancelled: [],
    no_show: [],
  }
  if (!allowed[booking.status]?.includes(status)) {
    throw new AppError(409, 'INVALID_STATE', 'Trạng thái lịch hẹn không thể chuyển theo thao tác này.')
  }
  const update = await pool.query<BookingRecord>(
    `UPDATE bookings SET status = $1 WHERE id = $2 AND stylist_id = $3
     RETURNING id, customer_id AS "customerId", stylist_id AS "stylistId", service_id AS "serviceId",
       service_name_snapshot AS "serviceName", price_cents_snapshot AS "priceCents", duration_minutes_snapshot AS "durationMinutes",
       starts_at AS "startsAt", ends_at AS "endsAt", status::text, notes`,
    [status, request.params.id, stylistId],
  )
  sendData(response, update.rows[0])
}))

router.get('/schedules', asyncHandler(async (request, response) => {
  const stylistId = await getStylistId(request.user?.id ?? '')
  const result = await pool.query<ScheduleRuleRecord>(
    `SELECT id, stylist_id AS "stylistId", day_of_week AS "dayOfWeek", specific_date AS "specificDate",
      start_time::text AS "startTime", end_time::text AS "endTime", is_day_off AS "isDayOff"
     FROM stylist_schedules WHERE stylist_id = $1 ORDER BY specific_date NULLS FIRST, day_of_week`,
    [stylistId],
  )
  sendData(response, result.rows)
}))

router.put('/schedules', validateBody(scheduleSchema), asyncHandler(async (request, response) => {
  const stylistId = await getStylistId(request.user?.id ?? '')
  const { rules } = request.body as z.infer<typeof scheduleSchema>
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    await client.query('DELETE FROM stylist_schedules WHERE stylist_id = $1', [stylistId])
    for (const rule of rules) {
      await client.query(
        `INSERT INTO stylist_schedules (stylist_id, day_of_week, specific_date, start_time, end_time, is_day_off)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [stylistId, rule.dayOfWeek, rule.specificDate, rule.isDayOff ? null : rule.startTime, rule.isDayOff ? null : rule.endTime, rule.isDayOff],
      )
    }
    await client.query('COMMIT')
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
  sendData(response, rules)
}))

export default router
