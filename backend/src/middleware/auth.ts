import type { NextFunction, Request, RequestHandler, Response } from 'express'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import type { AuthUser, JwtClaims, UserRole } from '../types/domain.js'
import { AppError } from '../utils/http.js'

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser
    }
  }
}

export const signAccessToken = (user: Pick<AuthUser, 'id' | 'role'>): string => {
  return jwt.sign({ sub: user.id, role: user.role }, env.JWT_SECRET, { expiresIn: '7d' })
}

export const requireAuth: RequestHandler = (request, _response, next) => {
  const header = request.header('authorization')
  const token = header?.startsWith('Bearer ') ? header.slice(7) : null

  if (!token) {
    next(new AppError(401, 'UNAUTHORIZED', 'Vui lòng đăng nhập để tiếp tục.'))
    return
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET)
    if (typeof decoded === 'string' || typeof decoded.sub !== 'string' || !isUserRole(decoded.role)) {
      throw new Error('Invalid token claims')
    }
    const claims: JwtClaims = { sub: decoded.sub, role: decoded.role }
    request.user = { id: claims.sub, fullName: '', email: '', phone: null, role: claims.role }
    next()
  } catch {
    next(new AppError(401, 'UNAUTHORIZED', 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.'))
  }
}

export const requireRole = (...roles: UserRole[]): RequestHandler => {
  return (request: Request, _response: Response, next: NextFunction): void => {
    if (!request.user || !roles.includes(request.user.role)) {
      next(new AppError(403, 'FORBIDDEN', 'Bạn không có quyền truy cập khu vực này.'))
      return
    }
    next()
  }
}

const isUserRole = (value: unknown): value is UserRole => {
  return value === 'customer' || value === 'stylist' || value === 'admin'
}
