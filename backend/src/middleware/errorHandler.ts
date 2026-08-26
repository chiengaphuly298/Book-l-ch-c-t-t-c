import type { ErrorRequestHandler } from 'express'
import { AppError } from '../utils/http.js'

export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error instanceof AppError) {
    response.status(error.statusCode).json({
      error: {
        code: error.code,
        message: error.message,
        ...(error.fieldErrors ? { fieldErrors: error.fieldErrors } : {}),
      },
    })
    return
  }

  if (isPgError(error) && error.code === '23P01') {
    response.status(409).json({
      error: {
        code: 'BOOKING_CONFLICT',
        message: 'Khung giờ vừa được người khác đặt, vui lòng chọn giờ khác.',
      },
    })
    return
  }

  if (isPgError(error) && error.code === '23505') {
    response.status(409).json({
      error: {
        code: 'INVALID_STATE',
        message: 'Dữ liệu đã tồn tại, vui lòng kiểm tra lại.',
      },
    })
    return
  }

  console.error(error)
  response.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Có lỗi xảy ra, vui lòng thử lại sau.',
    },
  })
}

const isPgError = (error: unknown): error is { code: string } => {
  return typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string'
}
