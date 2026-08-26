import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { pool } from '../db/pool.js'
import { requireAuth, signAccessToken } from '../middleware/auth.js'
import { validateBody } from '../middleware/validate.js'
import type { AuthUser, UserRole } from '../types/domain.js'
import { AppError, asyncHandler, sendData } from '../utils/http.js'

const router = Router()

const loginSchema = z.object({
  email: z.string().email('Email chưa đúng định dạng.'),
  password: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự.'),
})

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Họ tên tối thiểu 2 ký tự.').max(120),
  email: z.string().email('Email chưa đúng định dạng.'),
  phone: z.string().trim().min(9, 'Số điện thoại chưa hợp lệ.').max(24),
  password: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự.').max(72),
})

router.post('/login', validateBody(loginSchema), asyncHandler(async (request, response) => {
  const { email, password } = request.body as z.infer<typeof loginSchema>
  const result = await pool.query<DbUser>(
    `SELECT u.id, u.full_name, u.email::text, u.phone, u.password_hash, u.role::text,
      s.id AS stylist_id
     FROM users u LEFT JOIN stylists s ON s.user_id = u.id
     WHERE u.email = $1`,
    [email.toLowerCase()],
  )
  const user = result.rows[0]
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw new AppError(401, 'UNAUTHORIZED', 'Email hoặc mật khẩu không đúng.')
  }
  sendData(response, { token: signAccessToken({ id: user.id, role: user.role }), user: toAuthUser(user) })
}))

router.post('/register', validateBody(registerSchema), asyncHandler(async (request, response) => {
  const body = request.body as z.infer<typeof registerSchema>
  const passwordHash = await bcrypt.hash(body.password, 12)
  const result = await pool.query<DbUser>(
    `INSERT INTO users (full_name, email, phone, password_hash, role)
     VALUES ($1, $2, $3, $4, 'customer')
     RETURNING id, full_name, email::text, phone, password_hash, role::text`,
    [body.fullName, body.email.toLowerCase(), body.phone, passwordHash],
  )
  const user = result.rows[0]
  if (!user) {
    throw new AppError(500, 'INTERNAL_ERROR', 'Không thể tạo tài khoản.')
  }
  sendData(response, { token: signAccessToken({ id: user.id, role: user.role }), user: toAuthUser(user) }, 201)
}))

router.get('/me', requireAuth, asyncHandler(async (request, response) => {
  const result = await pool.query<DbUser>(
    `SELECT u.id, u.full_name, u.email::text, u.phone, u.password_hash, u.role::text,
      s.id AS stylist_id
     FROM users u LEFT JOIN stylists s ON s.user_id = u.id WHERE u.id = $1`,
    [request.user?.id],
  )
  const user = result.rows[0]
  if (!user) {
    throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy tài khoản.')
  }
  sendData(response, toAuthUser(user))
}))

interface DbUser {
  id: string
  full_name: string
  email: string
  phone: string | null
  password_hash: string
  role: UserRole
  stylist_id?: string | null
}

const toAuthUser = (user: DbUser): AuthUser => ({
  id: user.id,
  fullName: user.full_name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  ...(user.stylist_id ? { stylistId: user.stylist_id } : {}),
})

export default router
