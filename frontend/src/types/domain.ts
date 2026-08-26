export type UserRole = 'customer' | 'stylist' | 'admin'
export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show'
export type AppointmentFilter = 'all' | 'upcoming' | 'completed' | 'cancelled'
export type AdminTab = 'overview' | 'services' | 'stylists' | 'bookings'

export interface User {
  id: string
  fullName: string
  email: string
  phone: string | null
  role: UserRole
  stylistId?: string
}

export interface Service {
  id: string
  name: string
  slug: string
  description: string
  priceCents: number
  durationMinutes: number
  imageUrl: string | null
  isActive: boolean
}

export interface Stylist {
  id: string
  userId: string
  fullName: string
  email?: string
  phone?: string | null
  bio: string
  avatarUrl: string | null
  rating: number
  reviewCount: number
}

export interface Review {
  id: string
  bookingId: string
  rating: number
  comment: string | null
  createdAt: string
}

export interface Booking {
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
  review: Review | null
}

export interface AvailabilitySlot {
  startsAt: string
  endsAt: string
  status: 'available' | 'booked' | 'outside_schedule'
}

export interface ScheduleRule {
  id?: string
  stylistId?: string
  dayOfWeek: number | null
  specificDate: string | null
  startTime: string | null
  endTime: string | null
  isDayOff: boolean
}

export interface AdminStats {
  revenueCents: number
  totalBookings: number
  pendingBookings: number
  trend: Array<{ label: string; bookings: number; revenueCents: number }>
}

export interface Paginated<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export interface BookingWizardState {
  serviceId: string | null
  stylistId: string | null
  date: string
  startsAt: string | null
  endsAt: string | null
  notes: string
}
