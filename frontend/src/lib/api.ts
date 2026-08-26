import {
  demoAvailability,
  demoCancelBooking,
  demoCreateBooking,
  demoCreateReview,
  demoGetAdminState,
  demoGetBookings,
  demoGetSchedules,
  demoGetServices,
  demoGetStylistBookings,
  demoGetStylists,
  demoLogin,
  demoMe,
  demoRegister,
  demoUpdateBookingStatus,
  demoUpdateSchedules,
} from './demoStore'
import type { AdminStats, AvailabilitySlot, Booking, ScheduleRule, Service, Stylist, User, Review, Paginated } from '../types/domain'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api'

export class ApiError extends Error {
  readonly code: string
  readonly status: number
  readonly fieldErrors?: Record<string, string>

  constructor(message: string, status = 500, code = 'INTERNAL_ERROR', fieldErrors?: Record<string, string>) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

const request = async <T>(path: string, options: RequestInit = {}, token?: string): Promise<T> => {
  const headers = new Headers(options.headers)
  headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)
  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers })
  const raw = await response.text()
  let payload: { data?: T; error?: { message: string; code: string; fieldErrors?: Record<string, string> } } = {}
  if (raw) {
    try { payload = JSON.parse(raw) as typeof payload } catch { throw new SyntaxError('API response was not JSON') }
  }
  if (!response.ok || payload.data === undefined) {
    throw new ApiError(payload.error?.message ?? 'Có lỗi xảy ra, vui lòng thử lại.', response.status, payload.error?.code, payload.error?.fieldErrors)
  }
  return payload.data
}

const shouldUseDemo = (error: unknown): boolean => {
  const demoSession = typeof localStorage !== 'undefined' && Boolean(localStorage.getItem('atelier-token')?.startsWith('demo-token:'))
  return error instanceof TypeError || error instanceof SyntaxError || (error instanceof ApiError && (error.status >= 500 || (error.status === 401 && demoSession)))
}

export const authApi = {
  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    try { return await request<{ user: User; token: string }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }) }
    catch (error) { if (shouldUseDemo(error)) { const result = demoLogin(email, password); if (result) return result } throw error instanceof Error ? error : new ApiError('Email hoặc mật khẩu không đúng.', 401, 'UNAUTHORIZED') }
  },
  async register(input: { fullName: string; email: string; phone: string; password: string }): Promise<{ user: User; token: string }> {
    try { return await request<{ user: User; token: string }>('/auth/register', { method: 'POST', body: JSON.stringify(input) }) }
    catch (error) { if (shouldUseDemo(error)) return demoRegister(input); throw error }
  },
  async me(token: string): Promise<User> {
    try { return await request<User>('/auth/me', {}, token) }
    catch (error) { if (shouldUseDemo(error)) { const user = demoMe(token); if (user) return user } throw error }
  },
}

export const publicApi = {
  async services(): Promise<Service[]> { try { return await request<Service[]>('/services') } catch (error) { if (shouldUseDemo(error)) return demoGetServices(); throw error } },
  async stylists(): Promise<Stylist[]> { try { return await request<Stylist[]>('/stylists') } catch (error) { if (shouldUseDemo(error)) return demoGetStylists(); throw error } },
}

export const bookingApi = {
  async availability(stylistId: string, serviceId: string, date: string): Promise<AvailabilitySlot[]> {
    try { return await request<AvailabilitySlot[]>(`/availability?stylistId=${encodeURIComponent(stylistId)}&serviceId=${encodeURIComponent(serviceId)}&date=${date}`) }
    catch (error) { if (shouldUseDemo(error)) return demoAvailability(stylistId, serviceId, date); throw error }
  },
  async create(input: { customerId: string; stylistId: string; serviceId: string; serviceName: string; priceCents: number; durationMinutes: number; startsAt: string; endsAt: string; notes: string | null }, token?: string): Promise<Booking> {
    try { return await request<Booking>('/bookings', { method: 'POST', body: JSON.stringify(input) }, token) }
    catch (error) { if (shouldUseDemo(error)) return demoCreateBooking({ ...input, status: 'pending' }); throw error }
  },
  async mine(customerId: string, token?: string): Promise<Booking[]> { try { return await request<Booking[]>('/bookings/me', {}, token) } catch (error) { if (shouldUseDemo(error)) return demoGetBookings(customerId); throw error } },
  async cancel(id: string, customerId: string, token?: string): Promise<Booking> { try { return await request<Booking>(`/bookings/${id}/cancel`, { method: 'PATCH' }, token) } catch (error) { if (shouldUseDemo(error)) return demoCancelBooking(id, customerId); throw error } },
  async review(id: string, customerId: string, rating: number, comment: string, token?: string): Promise<Review> { try { return await request<Review>(`/bookings/${id}/review`, { method: 'POST', body: JSON.stringify({ rating, comment }) }, token) } catch (error) { if (shouldUseDemo(error)) return demoCreateReview(id, customerId, rating, comment); throw error } },
}

export const stylistApi = {
  async bookings(stylistId: string, from: string, to: string, token?: string): Promise<Booking[]> { try { return await request<Booking[]>(`/stylist/bookings?from=${from}&to=${to}`, {}, token) } catch (error) { if (shouldUseDemo(error)) return demoGetStylistBookings(stylistId).filter((booking) => booking.startsAt.slice(0, 10) >= from && booking.startsAt.slice(0, 10) <= to); throw error } },
  async updateStatus(id: string, stylistId: string, status: Booking['status'], token?: string): Promise<Booking> { try { return await request<Booking>(`/stylist/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }, token) } catch (error) { if (shouldUseDemo(error)) return demoUpdateBookingStatus(id, stylistId, status); throw error } },
  async schedules(stylistId: string, token?: string): Promise<ScheduleRule[]> { try { return await request<ScheduleRule[]>('/stylist/schedules', {}, token) } catch (error) { if (shouldUseDemo(error)) return demoGetSchedules(stylistId); throw error } },
  async updateSchedules(stylistId: string, rules: ScheduleRule[], token?: string): Promise<ScheduleRule[]> { try { return await request<ScheduleRule[]>('/stylist/schedules', { method: 'PUT', body: JSON.stringify({ rules }) }, token) } catch (error) { if (shouldUseDemo(error)) return demoUpdateSchedules(stylistId, rules); throw error } },
}

type ServiceInput = { name: string; slug: string; description: string; priceCents: number; durationMinutes: number; imageUrl: string | null; isActive: boolean }
type StylistInput = { fullName: string; email: string; phone: string; bio: string; avatarUrl: string | null }

export const adminApi = {
  async stats(token?: string): Promise<AdminStats> {
    try { return await request<AdminStats>('/admin/stats', {}, token) }
    catch (error) {
      if (shouldUseDemo(error)) {
        const state = demoGetAdminState()
        const revenueCents = state.bookings.filter((booking) => ['confirmed', 'completed'].includes(booking.status)).reduce((sum, booking) => sum + booking.priceCents, 0)
        return { revenueCents, totalBookings: state.bookings.length, pendingBookings: state.bookings.filter((booking) => booking.status === 'pending').length, trend: Array.from({ length: 7 }, (_, index) => ({ label: `${index + 1}/08`, bookings: index === 5 ? 4 : index % 3, revenueCents: index === 5 ? revenueCents : 0 })) }
      }
      throw error
    }
  },
  async state(token?: string): Promise<{ services: Service[]; stylists: Stylist[]; bookings: Booking[] }> {
    try {
      const [services, stylists, result] = await Promise.all([
        request<Service[]>('/services', {}, token),
        request<Stylist[]>('/stylists', {}, token),
        request<Paginated<Booking>>('/admin/bookings?page=1&pageSize=100', {}, token),
      ])
      return { services, stylists, bookings: result.items }
    } catch (error) { if (shouldUseDemo(error)) { const state = demoGetAdminState(); return { services: state.services, stylists: state.stylists, bookings: state.bookings } } throw error }
  },
  async createService(input: ServiceInput, token?: string): Promise<Service> {
    try { return await request<Service>('/admin/services', { method: 'POST', body: JSON.stringify(input) }, token) }
    catch (error) {
      if (!shouldUseDemo(error)) throw error
      const state = demoGetAdminState(); const service: Service = { ...input, id: `demo-service-${Date.now()}` }; state.services.push(service); localStorage.setItem('atelier-demo-state-v1', JSON.stringify(state)); return service
    }
  },
  async updateService(id: string, input: Partial<ServiceInput>, token?: string): Promise<Service> {
    try { return await request<Service>(`/admin/services/${id}`, { method: 'PATCH', body: JSON.stringify(input) }, token) }
    catch (error) {
      if (!shouldUseDemo(error)) throw error
      const state = demoGetAdminState(); const index = state.services.findIndex((service) => service.id === id); if (index < 0) throw new ApiError('Không tìm thấy dịch vụ.', 404, 'NOT_FOUND'); const service = { ...state.services[index], ...input }; state.services[index] = service; localStorage.setItem('atelier-demo-state-v1', JSON.stringify(state)); return service
    }
  },
  async deleteService(id: string, token?: string): Promise<void> {
    try { await request<{ id: string }>(`/admin/services/${id}`, { method: 'DELETE' }, token) }
    catch (error) { if (!shouldUseDemo(error)) throw error; const state = demoGetAdminState(); state.services = state.services.map((service) => service.id === id ? { ...service, isActive: false } : service); localStorage.setItem('atelier-demo-state-v1', JSON.stringify(state)) }
  },
  async createStylist(input: StylistInput, token?: string): Promise<Stylist> {
    try { return await request<Stylist>('/admin/stylists', { method: 'POST', body: JSON.stringify(input) }, token) }
    catch (error) {
      if (!shouldUseDemo(error)) throw error
      const state = demoGetAdminState(); const stylist: Stylist = { id: `demo-stylist-${Date.now()}`, userId: `demo-user-${Date.now()}`, ...input, rating: 5, reviewCount: 0 }; state.stylists.push(stylist); localStorage.setItem('atelier-demo-state-v1', JSON.stringify(state)); return stylist
    }
  },
  async updateStylist(id: string, input: Partial<StylistInput>, token?: string): Promise<Stylist> {
    try { return await request<Stylist>(`/admin/stylists/${id}`, { method: 'PATCH', body: JSON.stringify(input) }, token) }
    catch (error) {
      if (!shouldUseDemo(error)) throw error
      const state = demoGetAdminState(); const index = state.stylists.findIndex((stylist) => stylist.id === id); if (index < 0) throw new ApiError('Không tìm thấy hồ sơ thợ.', 404, 'NOT_FOUND'); const stylist = { ...state.stylists[index], ...input }; state.stylists[index] = stylist; localStorage.setItem('atelier-demo-state-v1', JSON.stringify(state)); return stylist
    }
  },
  async deleteStylist(id: string, token?: string): Promise<void> {
    try { await request<{ id: string }>(`/admin/stylists/${id}`, { method: 'DELETE' }, token) }
    catch (error) { if (!shouldUseDemo(error)) throw error; const state = demoGetAdminState(); state.stylists = state.stylists.filter((stylist) => stylist.id !== id); localStorage.setItem('atelier-demo-state-v1', JSON.stringify(state)) }
  },
  async updateBookingStatus(id: string, status: Booking['status'], token?: string): Promise<Booking> {
    try { return await request<Booking>(`/admin/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }, token) }
    catch (error) { if (shouldUseDemo(error)) return demoUpdateBookingStatus(id, demoGetAdminState().bookings.find((booking) => booking.id === id)?.stylistId ?? '', status); throw error }
  },
}
