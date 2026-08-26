export type UserRole = 'customer' | 'stylist' | 'admin'
export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show'

export interface AuthUser {
  id: string
  fullName: string
  email: string
  phone: string | null
  role: UserRole
  stylistId?: string
}

export interface JwtClaims {
  sub: string
  role: UserRole
}

export interface ServiceRecord {
  id: string
  name: string
  slug: string
  description: string
  priceCents: number
  durationMinutes: number
  imageUrl: string | null
  isActive: boolean
}

export interface StylistRecord {
  id: string
  userId: string
  fullName: string
  bio: string
  avatarUrl: string | null
  rating: number
  reviewCount: number
}

export interface BookingRecord {
  id: string
  customerId: string
  customerName: string
  customerPhone: string | null
  stylistId: string
  stylistName: string
  serviceId: string
  serviceName: string
  priceCents: number
  durationMinutes: number
  startsAt: string
  endsAt: string
  status: BookingStatus
  notes: string | null
  review: ReviewRecord | null
}

export interface ReviewRecord {
  id: string
  bookingId: string
  rating: number
  comment: string | null
  createdAt: string
}

export interface ScheduleRuleRecord {
  id: string
  stylistId: string
  dayOfWeek: number | null
  specificDate: string | null
  startTime: string | null
  endTime: string | null
  isDayOff: boolean
}
