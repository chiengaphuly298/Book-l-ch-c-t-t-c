import { Router } from 'express'
import { z } from 'zod'
import { getAvailability } from '../services/availability.js'
import { AppError, asyncHandler, sendData } from '../utils/http.js'

const router = Router()
const querySchema = z.object({
  stylistId: z.string().uuid(),
  serviceId: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
})

router.get('/', asyncHandler(async (request, response) => {
  const parsed = querySchema.safeParse(request.query)
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}
    for (const issue of parsed.error.issues) fieldErrors[issue.path.join('.') || 'query'] ??= issue.message
    throw new AppError(422, 'VALIDATION_ERROR', 'Thông tin kiểm tra lịch chưa hợp lệ.', fieldErrors)
  }
  sendData(response, await getAvailability(parsed.data))
}))

export default router
