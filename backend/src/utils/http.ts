import type { NextFunction, Request, RequestHandler, Response } from 'express'

export type ApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'BOOKING_CONFLICT'
  | 'INVALID_STATE'
  | 'INTERNAL_ERROR'

export class AppError extends Error {
  public readonly statusCode: number
  public readonly code: ApiErrorCode
  public readonly fieldErrors?: Record<string, string>

  constructor(statusCode: number, code: ApiErrorCode, message: string, fieldErrors?: Record<string, string>) {
    super(message)
    this.name = 'AppError'
    this.statusCode = statusCode
    this.code = code
    this.fieldErrors = fieldErrors
  }
}

export const asyncHandler = (handler: (req: Request, res: Response, next: NextFunction) => Promise<void>): RequestHandler => {
  return (req, res, next) => {
    void handler(req, res, next).catch(next)
  }
}

export const sendData = <T>(res: Response, data: T, status = 200): void => {
  res.status(status).json({ data })
}

export const parsePagination = (request: Request): { page: number; pageSize: number; offset: number } => {
  const pageValue = Number(request.query.page ?? 1)
  const pageSizeValue = Number(request.query.pageSize ?? 10)
  const page = Number.isInteger(pageValue) && pageValue > 0 ? Math.min(pageValue, 1000) : 1
  const pageSize = Number.isInteger(pageSizeValue) && pageSizeValue > 0 ? Math.min(pageSizeValue, 50) : 10
  return { page, pageSize, offset: (page - 1) * pageSize }
}
