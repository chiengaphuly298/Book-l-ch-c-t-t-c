import { Router } from 'express'
import { pool } from '../db/pool.js'
import type { ServiceRecord, StylistRecord } from '../types/domain.js'
import { asyncHandler, sendData } from '../utils/http.js'

const router = Router()

router.get('/services', asyncHandler(async (_request, response) => {
  const result = await pool.query<ServiceRecord>(
    `SELECT id, name, slug, description, price_cents AS "priceCents", duration_minutes AS "durationMinutes",
      image_url AS "imageUrl", is_active AS "isActive"
     FROM services WHERE is_active = true ORDER BY created_at ASC`,
  )
  sendData(response, result.rows)
}))

router.get('/services/:id', asyncHandler(async (request, response) => {
  const result = await pool.query<ServiceRecord>(
    `SELECT id, name, slug, description, price_cents AS "priceCents", duration_minutes AS "durationMinutes",
      image_url AS "imageUrl", is_active AS "isActive"
     FROM services WHERE id = $1 AND is_active = true`,
    [request.params.id],
  )
  sendData(response, result.rows[0] ?? null)
}))

router.get('/stylists', asyncHandler(async (_request, response) => {
  const result = await pool.query<StylistRecord>(
    `SELECT s.id, s.user_id AS "userId", u.full_name AS "fullName", s.bio,
      s.avatar_url AS "avatarUrl", s.rating::float, s.review_count AS "reviewCount"
     FROM stylists s JOIN users u ON u.id = s.user_id ORDER BY s.rating DESC, u.full_name ASC`,
  )
  sendData(response, result.rows)
}))

router.get('/stylists/:id', asyncHandler(async (request, response) => {
  const result = await pool.query<StylistRecord>(
    `SELECT s.id, s.user_id AS "userId", u.full_name AS "fullName", s.bio,
      s.avatar_url AS "avatarUrl", s.rating::float, s.review_count AS "reviewCount"
     FROM stylists s JOIN users u ON u.id = s.user_id WHERE s.id = $1`,
    [request.params.id],
  )
  sendData(response, result.rows[0] ?? null)
}))

export default router
