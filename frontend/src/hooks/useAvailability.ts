import { useCallback, useEffect, useState } from 'react'
import { ApiError, bookingApi } from '../lib/api'
import type { AvailabilitySlot } from '../types/domain'

export const useAvailability = (stylistId: string | null, serviceId: string | null, date: string): { slots: AvailabilitySlot[]; isLoading: boolean; error: string | null; refresh: () => void } => {
  const [slots, setSlots] = useState<AvailabilitySlot[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const refresh = useCallback(() => setRefreshKey((value) => value + 1), [])

  useEffect(() => {
    if (!stylistId || !serviceId || !date) {
      setSlots([])
      return
    }
    let active = true
    setIsLoading(true)
    setError(null)
    void bookingApi.availability(stylistId, serviceId, date)
      .then((nextSlots) => { if (active) setSlots(nextSlots) })
      .catch((reason: unknown) => { if (active) setError(reason instanceof ApiError ? reason.message : 'Không thể tải khung giờ.') })
      .finally(() => { if (active) setIsLoading(false) })
    return () => { active = false }
  }, [date, refreshKey, serviceId, stylistId])

  return { slots, isLoading, error, refresh }
}
