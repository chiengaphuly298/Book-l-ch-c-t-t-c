import type { BookingStatus } from '../types/domain'

export const formatVnd = (cents: number): string => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(cents / 100)
}

export const formatDuration = (minutes: number): string => {
  if (minutes >= 60) return `${Math.floor(minutes / 60)} giờ${minutes % 60 ? ` ${minutes % 60} phút` : ''}`
  return `${minutes} phút`
}

export const formatDate = (value: string | Date, options: Intl.DateTimeFormatOptions = { weekday: 'short', day: '2-digit', month: '2-digit' }): string => {
  return new Intl.DateTimeFormat('vi-VN', options).format(new Date(value))
}

export const formatLongDate = (value: string | Date): string => {
  return new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).format(new Date(value))
}

export const formatTime = (value: string | Date): string => {
  return new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit' }).format(new Date(value))
}

export const dateKey = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const bookingStatusLabel: Record<BookingStatus, string> = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
  no_show: 'Không đến',
}

export const bookingStatusTone: Record<BookingStatus, 'brass' | 'ink' | 'success' | 'danger' | 'muted'> = {
  pending: 'brass',
  confirmed: 'ink',
  completed: 'success',
  cancelled: 'danger',
  no_show: 'muted',
}
