import type { RequestHandler } from 'express'
import type { z } from 'zod'
import { AppError } from '../utils/http.js'

export const validateBody = (schema: z.ZodType): RequestHandler => {
  return (request, _response, next) => {
    const result = schema.safeParse(request.body)
    if (!result.success) {
      const fieldErrors: Record<string, string> = {}
      for (const issue of result.error.issues) {
        const field = issue.path.join('.') || 'form'
        fieldErrors[field] ??= issue.message
      }
      next(new AppError(422, 'VALIDATION_ERROR', 'Vui lòng kiểm tra lại thông tin.', fieldErrors))
      return
    }
    request.body = result.data
    next()
  }
}
