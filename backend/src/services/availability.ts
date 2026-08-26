import { pool } from '../db/pool.js'
import type { BookingStatus } from '../types/domain.js'
import { AppError } from '../utils/http.js'
import { localDateTimeToUtc } from '../utils/time.js'

interface AvailabilityQuery {
  stylistId: string
  serviceId: string
  date: string
}

export interface AvailabilitySlot {
  startsAt: string
  endsAt: string
  status: 'available' | 'booked' | 'outside_schedule'
}

interface ScheduleWindow {
  startTime: string | null
  endTime: string | null
  isDayOff: boolean
}

const BLOCKING_STATUSES: BookingStatus[] = ['pending', 'confirmed']

export const getAvailability = async ({ stylistId, serviceId, date }: AvailabilityQuery): Promise<AvailabilitySlot[]> => {
  const serviceResult = await pool.query<{ duration_minutes: number }>(
    'SELECT duration_minutes FROM services WHERE id = $1 AND is_active = true',
    [serviceId],
  )
  const service = serviceResult.rows[0]
  if (!service) {
    throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy dịch vụ đang hoạt động.')
  }

  const scheduleResult = await pool.query<ScheduleWindow>(
    `SELECT start_time::text AS "startTime", end_time::text AS "endTime", is_day_off AS "isDayOff"
     FROM stylist_schedules
     WHERE stylist_id = $1 AND (specific_date = $2::date OR (specific_date IS NULL AND day_of_week = EXTRACT(DOW FROM $2::date)))
     ORDER BY specific_date DESC NULLS LAST
     LIMIT 1`,
    [stylistId, date],
  )
  const schedule = scheduleResult.rows[0]
  if (!schedule || schedule.isDayOff || !schedule.startTime || !schedule.endTime) {
    return []
  }

  const dayStart = localDateTimeToUtc(date, schedule.startTime)
  const dayEnd = localDateTimeToUtc(date, schedule.endTime)
  const bookingsResult = await pool.query<{ starts_at: Date; ends_at: Date; status: BookingStatus }>(
    `SELECT starts_at, ends_at, status FROM bookings
     WHERE stylist_id = $1 AND starts_at < $3::timestamptz AND ends_at > $2::timestamptz
       AND status = ANY($4::booking_status[])`,
    [stylistId, dayStart.toISOString(), dayEnd.toISOString(), BLOCKING_STATUSES],
  )

  const slots: AvailabilitySlot[] = []
  const durationMs = service.duration_minutes * 60_000
  const stepMs = 30 * 60_000
  for (let start = dayStart.getTime(); start + durationMs <= dayEnd.getTime(); start += stepMs) {
    const startsAt = new Date(start)
    const endsAt = new Date(start + durationMs)
    const isBooked = bookingsResult.rows.some((booking) => {
      return new Date(booking.starts_at).getTime() < endsAt.getTime() && new Date(booking.ends_at).getTime() > startsAt.getTime()
    })
    slots.push({ startsAt: startsAt.toISOString(), endsAt: endsAt.toISOString(), status: isBooked ? 'booked' : 'available' })
  }
  return slots
}
