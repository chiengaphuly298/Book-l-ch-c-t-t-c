import { assets } from '../data/assets'
import { dateKey } from './formatters'
import type { AvailabilitySlot, Booking, Review, ScheduleRule, Service, Stylist, User } from '../types/domain'

const STORAGE_KEY = 'atelier-demo-state-v1'

interface DemoState {
  users: User[]
  services: Service[]
  stylists: Stylist[]
  bookings: Booking[]
  schedules: ScheduleRule[]
}

const demoUsers: User[] = [
  { id: 'demo-admin', fullName: 'Nguyễn Minh Anh', email: 'admin@atelier.local', phone: '0901000001', role: 'admin' },
  { id: 'demo-stylist-le', fullName: 'Lê Minh Quân', email: 'stylist.le@atelier.local', phone: '0901000002', role: 'stylist', stylistId: 'demo-stylist-1' },
  { id: 'demo-customer', fullName: 'Trần Gia Huy', email: 'customer@atelier.local', phone: '0901000003', role: 'customer' },
  { id: 'demo-stylist-bao', fullName: 'Phạm Quốc Bảo', email: 'stylist.bao@atelier.local', phone: '0901000004', role: 'stylist', stylistId: 'demo-stylist-2' },
  { id: 'demo-stylist-khoa', fullName: 'Vũ Đức Khoa', email: 'stylist.khoa@atelier.local', phone: '0901000005', role: 'stylist', stylistId: 'demo-stylist-3' },
]

const demoServices: Service[] = [
  { id: 'demo-service-1', name: 'Signature Cut', slug: 'signature-cut', description: 'Tư vấn form mặt, cắt tạo kiểu và sấy hoàn thiện theo cá tính.', priceCents: 28000000, durationMinutes: 45, imageUrl: assets.chairImageUrl, isActive: true },
  { id: 'demo-service-2', name: 'Classic Fade', slug: 'classic-fade', description: 'Fade sắc nét, đường viền gọn và styling matte tự nhiên.', priceCents: 32000000, durationMinutes: 60, imageUrl: assets.stylistMinhImage, isActive: true },
  { id: 'demo-service-3', name: 'Beard Ritual', slug: 'beard-ritual', description: 'Tỉa râu, khăn nóng và dưỡng ẩm da mặt trong một ritual thư giãn.', priceCents: 22000000, durationMinutes: 35, imageUrl: assets.razorImageUrl, isActive: true },
  { id: 'demo-service-4', name: 'Hot Towel Shave', slug: 'hot-towel-shave', description: 'Cạo êm với khăn nóng, straight razor và aftershave dịu nhẹ.', priceCents: 26000000, durationMinutes: 40, imageUrl: assets.towelImageUrl, isActive: true },
  { id: 'demo-service-5', name: 'Executive Grooming', slug: 'executive-grooming', description: 'Combo Signature Cut và Beard Ritual cho lịch trình bận rộn.', priceCents: 42000000, durationMinutes: 80, imageUrl: assets.chairImageUrl, isActive: true },
  { id: 'demo-service-6', name: 'Young Gentleman', slug: 'young-gentleman', description: 'Form cắt nhẹ, dễ chăm sóc, phù hợp học sinh và sinh viên.', priceCents: 18000000, durationMinutes: 35, imageUrl: assets.stylistKhoaImage, isActive: true },
]

const demoStylists: Stylist[] = [
  { id: 'demo-stylist-1', userId: 'demo-stylist-le', fullName: 'Lê Minh Quân', bio: 'Chuyên classic fade và những đường cắt sạch, gọn, có chủ đích.', avatarUrl: assets.stylistMinhImage, rating: 4.9, reviewCount: 128 },
  { id: 'demo-stylist-2', userId: 'demo-stylist-bao', fullName: 'Phạm Quốc Bảo', bio: 'Tập trung vào texture tự nhiên và trải nghiệm tư vấn riêng cho từng khách.', avatarUrl: assets.stylistBaoImage, rating: 4.8, reviewCount: 96 },
  { id: 'demo-stylist-3', userId: 'demo-stylist-khoa', fullName: 'Vũ Đức Khoa', bio: 'Một chút tối giản, một chút phá cách — luôn tìm đúng form dành cho bạn.', avatarUrl: assets.stylistKhoaImage, rating: 4.9, reviewCount: 84 },
]

const localDateTime = (date: string, time: string): string => `${date}T${time}:00`
const addDays = (offset: number): string => {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() + offset)
  return dateKey(date)
}

const demoBookings: Booking[] = [
  { id: 'demo-booking-1', customerId: 'demo-customer', customerName: 'Trần Gia Huy', customerPhone: '0901000003', stylistId: 'demo-stylist-1', stylistName: 'Lê Minh Quân', serviceId: 'demo-service-2', serviceName: 'Classic Fade', priceCents: 32000000, durationMinutes: 60, startsAt: localDateTime(addDays(1), '10:00'), endsAt: localDateTime(addDays(1), '11:00'), status: 'confirmed', notes: 'Ưu tiên fade thấp, giữ texture trên đỉnh.', review: null },
  { id: 'demo-booking-2', customerId: 'demo-customer', customerName: 'Trần Gia Huy', customerPhone: '0901000003', stylistId: 'demo-stylist-2', stylistName: 'Phạm Quốc Bảo', serviceId: 'demo-service-1', serviceName: 'Signature Cut', priceCents: 28000000, durationMinutes: 45, startsAt: localDateTime(addDays(-8), '14:00'), endsAt: localDateTime(addDays(-8), '14:45'), status: 'completed', notes: 'Tạo cảm giác gọn và trưởng thành.', review: { id: 'demo-review-1', bookingId: 'demo-booking-2', rating: 5, comment: 'Không gian rất chỉn chu, Bảo tư vấn đúng form mình cần.', createdAt: localDateTime(addDays(-7), '16:00') } },
  { id: 'demo-booking-3', customerId: 'demo-customer', customerName: 'Trần Gia Huy', customerPhone: '0901000003', stylistId: 'demo-stylist-3', stylistName: 'Vũ Đức Khoa', serviceId: 'demo-service-4', serviceName: 'Hot Towel Shave', priceCents: 26000000, durationMinutes: 40, startsAt: localDateTime(addDays(-30), '10:00'), endsAt: localDateTime(addDays(-30), '10:40'), status: 'completed', notes: null, review: null },
]

const defaultState = (): DemoState => ({ users: demoUsers, services: demoServices, stylists: demoStylists, bookings: demoBookings, schedules: demoStylists.flatMap((stylist) => Array.from({ length: 7 }, (_, dayOfWeek) => ({ stylistId: stylist.id, dayOfWeek, specificDate: null, startTime: dayOfWeek === 0 ? null : '09:00', endTime: dayOfWeek === 0 ? null : '19:00', isDayOff: dayOfWeek === 0 }))) })

const readState = (): DemoState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) as DemoState : defaultState()
  } catch {
    return defaultState()
  }
}

const writeState = (state: DemoState): void => localStorage.setItem(STORAGE_KEY, JSON.stringify(state))

export const demoLogin = (email: string, password: string): { user: User; token: string } | null => {
  const passwordByEmail: Record<string, string> = {
    'admin@atelier.local': 'Admin123!',
    'stylist.le@atelier.local': 'Stylist123!',
    'customer@atelier.local': 'Customer123!',
    'stylist.bao@atelier.local': 'Stylist123!',
    'stylist.khoa@atelier.local': 'Stylist123!',
  }
  const state = readState()
  const user = state.users.find((candidate) => candidate.email === email.toLowerCase())
  if (!user || passwordByEmail[user.email] !== password) return null
  return { user, token: `demo-token:${user.id}` }
}

export const demoRegister = (input: Pick<User, 'fullName' | 'email' | 'phone'> & { password: string }): { user: User; token: string } => {
  const state = readState()
  const email = input.email.toLowerCase()
  if (state.users.some((user) => user.email === email)) throw new Error('Email đã được sử dụng.')
  const user: User = { id: `demo-user-${Date.now()}`, fullName: input.fullName, email, phone: input.phone, role: 'customer' }
  state.users.push(user)
  writeState(state)
  return { user, token: `demo-token:${user.id}` }
}

export const demoMe = (token: string): User | null => {
  const id = token.startsWith('demo-token:') ? token.replace('demo-token:', '') : ''
  return readState().users.find((user) => user.id === id) ?? null
}

export const demoGetServices = (): Service[] => readState().services.filter((service) => service.isActive)
export const demoGetStylists = (): Stylist[] => readState().stylists

export const demoAvailability = (stylistId: string, serviceId: string, date: string): AvailabilitySlot[] => {
  const state = readState()
  const service = state.services.find((candidate) => candidate.id === serviceId)
  const schedule = state.schedules.find((rule) => rule.stylistId === stylistId && rule.specificDate === date)
    ?? state.schedules.find((rule) => rule.stylistId === stylistId && rule.dayOfWeek === new Date(`${date}T12:00:00`).getDay())
  if (!service || !schedule || schedule.isDayOff || !schedule.startTime || !schedule.endTime) return []
  const result: AvailabilitySlot[] = []
  const [startHour, startMinute] = schedule.startTime.split(':').map(Number)
  const [endHour, endMinute] = schedule.endTime.split(':').map(Number)
  const opening = startHour * 60 + startMinute
  const closing = endHour * 60 + endMinute
  for (let minutes = opening; minutes + service.durationMinutes <= closing; minutes += 30) {
    const start = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
    const endMinutes = minutes + service.durationMinutes
    const end = `${String(Math.floor(endMinutes / 60)).padStart(2, '0')}:${String(endMinutes % 60).padStart(2, '0')}`
    const startsAt = localDateTime(date, start)
    const endsAt = localDateTime(date, end)
    const booked = state.bookings.some((booking) => booking.stylistId === stylistId && ['pending', 'confirmed'].includes(booking.status) && new Date(booking.startsAt) < new Date(endsAt) && new Date(booking.endsAt) > new Date(startsAt))
    result.push({ startsAt, endsAt, status: booked ? 'booked' : 'available' })
  }
  return result
}

export const demoCreateBooking = (input: Omit<Booking, 'id' | 'customerName' | 'customerPhone' | 'review' | 'stylistName'> & { customerId: string }): Booking => {
  const state = readState()
  const customer = state.users.find((user) => user.id === input.customerId)
  const stylist = state.stylists.find((candidate) => candidate.id === input.stylistId)
  const conflict = state.bookings.some((booking) => booking.stylistId === input.stylistId && ['pending', 'confirmed'].includes(booking.status) && new Date(booking.startsAt) < new Date(input.endsAt) && new Date(booking.endsAt) > new Date(input.startsAt))
  if (conflict) throw new Error('BOOKING_CONFLICT')
  const booking: Booking = { ...input, id: `demo-booking-${Date.now()}`, customerName: customer?.fullName ?? 'Khách hàng', customerPhone: customer?.phone ?? null, stylistName: stylist?.fullName ?? 'Thợ cắt', review: null }
  state.bookings.push(booking)
  writeState(state)
  return booking
}

export const demoGetBookings = (customerId: string): Booking[] => readState().bookings.filter((booking) => booking.customerId === customerId).sort((a, b) => b.startsAt.localeCompare(a.startsAt))
export const demoCancelBooking = (bookingId: string, customerId: string): Booking => {
  const state = readState()
  const booking = state.bookings.find((candidate) => candidate.id === bookingId && candidate.customerId === customerId)
  if (!booking || !['pending', 'confirmed'].includes(booking.status) || new Date(booking.startsAt) <= new Date()) throw new Error('INVALID_STATE')
  booking.status = 'cancelled'
  writeState(state)
  return booking
}
export const demoCreateReview = (bookingId: string, customerId: string, rating: number, comment: string): Review => {
  const state = readState()
  const booking = state.bookings.find((candidate) => candidate.id === bookingId && candidate.customerId === customerId && candidate.status === 'completed' && !candidate.review)
  if (!booking) throw new Error('INVALID_STATE')
  const review: Review = { id: `demo-review-${Date.now()}`, bookingId, rating, comment: comment || null, createdAt: new Date().toISOString() }
  booking.review = review
  writeState(state)
  return review
}

export const demoGetStylistBookings = (stylistId: string): Booking[] => readState().bookings.filter((booking) => booking.stylistId === stylistId).sort((a, b) => a.startsAt.localeCompare(b.startsAt))
export const demoUpdateBookingStatus = (bookingId: string, stylistId: string, status: Booking['status']): Booking => {
  const state = readState()
  const booking = state.bookings.find((candidate) => candidate.id === bookingId && candidate.stylistId === stylistId)
  if (!booking) throw new Error('NOT_FOUND')
  booking.status = status
  writeState(state)
  return booking
}
export const demoGetSchedules = (stylistId: string): ScheduleRule[] => readState().schedules.filter((rule) => rule.stylistId === stylistId)
export const demoUpdateSchedules = (stylistId: string, rules: ScheduleRule[]): ScheduleRule[] => {
  const state = readState()
  state.schedules = state.schedules.filter((rule) => rule.stylistId !== stylistId).concat(rules.map((rule) => ({ ...rule, stylistId })))
  writeState(state)
  return rules
}

export const demoGetAdminState = (): DemoState => readState()
export const demoSaveAdminState = (state: DemoState): void => writeState(state)
export type { DemoState }
