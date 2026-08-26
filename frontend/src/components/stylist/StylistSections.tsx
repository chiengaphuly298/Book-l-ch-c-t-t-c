import { CalendarDays, Check, ChevronLeft, ChevronRight, Clock3, FileText, Phone, Save, UserRound, X } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { formatDate, formatDuration, formatTime } from '../../lib/formatters'
import type { Booking, ScheduleRule } from '../../types/domain'
import { Button, IconButton, StatusBadge } from '../ui/Primitives'

const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']
const displayDayNames = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7']
const scheduleStart = 8 * 60
const slotHeight = 64

export const getMonday = (value: Date): Date => {
  const date = new Date(value)
  date.setHours(0, 0, 0, 0)
  const day = date.getDay()
  date.setDate(date.getDate() - (day === 0 ? 6 : day - 1))
  return date
}

export const addDays = (value: Date, days: number): Date => {
  const date = new Date(value)
  date.setDate(date.getDate() + days)
  return date
}

export const dateKey = (value: Date): string => {
  const y = value.getFullYear()
  const m = String(value.getMonth() + 1).padStart(2, '0')
  const d = String(value.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export const WeekCalendar = ({ weekStart, bookings, schedules, onBookingClick, onPrevious, onNext, onToday }: { weekStart: Date; bookings: Booking[]; schedules: ScheduleRule[]; onBookingClick: (booking: Booking) => void; onPrevious: () => void; onNext: () => void; onToday: () => void }): ReactNode => {
  const days = useMemo(() => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)), [weekStart])
  const hours = useMemo(() => Array.from({ length: 13 }, (_, index) => scheduleStart + index * 60), [])
  const bookingForDay = (day: Date): Booking[] => bookings.filter((booking) => dateKey(new Date(booking.startsAt)) === dateKey(day))
  const isDayOff = (day: Date): boolean => schedules.find((rule) => rule.specificDate === dateKey(day))?.isDayOff ?? schedules.find((rule) => rule.dayOfWeek === day.getDay())?.isDayOff ?? false

  return <div className="overflow-hidden rounded-(--radius-card) border border-(--color-line) bg-white/45"><div className="flex flex-col gap-3 border-b border-(--color-line) px-4 py-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-semibold">Tuần của bạn</p><p className="mt-1 text-xs text-(--color-muted)">{formatDate(weekStart, { day: '2-digit', month: '2-digit' })} — {formatDate(addDays(weekStart, 6), { day: '2-digit', month: '2-digit', year: 'numeric' })}</p></div><div className="flex items-center gap-1"><Button variant="ghost" className="min-h-9 px-3 text-xs" onClick={onToday}>Hôm nay</Button><IconButton label="Tuần trước" onClick={onPrevious} variant="outline"><ChevronLeft className="size-4" /></IconButton><IconButton label="Tuần sau" onClick={onNext} variant="outline"><ChevronRight className="size-4" /></IconButton></div></div><div className="scrollbar-hidden overflow-x-auto"><div className="min-w-[940px]"><div className="grid grid-cols-[64px_repeat(7,minmax(124px,1fr))] border-b border-(--color-line)"><div className="sticky left-0 z-20 bg-(--color-canvas-deep)" />{days.map((day) => { const today = dateKey(day) === dateKey(new Date()); return <div key={dateKey(day)} className={`border-l border-(--color-line) px-3 py-3 ${today ? 'bg-(--color-brass)/12' : ''}`}><p className={`text-[0.62rem] font-bold uppercase tracking-[0.12em] ${today ? 'text-(--color-warning)' : 'text-(--color-muted)'}`}>{dayNames[day.getDay()]}</p><p className={`mt-1 font-display text-xl font-semibold ${today ? 'text-(--color-warning)' : ''}`}>{day.getDate()}</p></div> })}</div><div className="grid grid-cols-[64px_repeat(7,minmax(124px,1fr))]"><div className="sticky left-0 z-20 bg-(--color-canvas-deep)">{hours.map((minutes) => <div key={minutes} className="relative h-16 border-b border-(--color-line)/70 px-2 pt-1 text-[0.6rem] font-semibold text-(--color-muted)">{String(Math.floor(minutes / 60)).padStart(2, '0')}:00</div>)}</div>{days.map((day) => { const isOff = isDayOff(day); return <div key={dateKey(day)} className={`relative border-l border-(--color-line) ${isOff ? 'crosshatch' : ''}`} style={{ height: `${hours.length * slotHeight}px` }}>{hours.map((minutes) => <div key={minutes} className="h-16 border-b border-(--color-line)/70" />)}{isOff ? <div className="absolute inset-0 grid place-items-center"><span className="rotate-[-45deg] text-[0.62rem] font-bold uppercase tracking-[0.16em] text-(--color-muted)/70">Ngày nghỉ</span></div> : null}{bookingForDay(day).map((booking) => <BookingBlock key={booking.id} booking={booking} onClick={() => onBookingClick(booking)} />)}</div> })}</div></div></div><div className="flex flex-wrap items-center gap-4 border-t border-(--color-line) px-4 py-3 text-[0.65rem] font-semibold text-(--color-muted)"><span className="flex items-center gap-2"><i className="size-2 rounded-full bg-(--color-ink)" />Đã đặt</span><span className="flex items-center gap-2"><i className="size-2 rounded-full border border-(--color-brass) bg-(--color-brass)/25" />Chờ xác nhận</span><span className="flex items-center gap-2"><i className="size-2 rounded-full bg-(--color-success)" />Hoàn thành</span><span className="flex items-center gap-2"><i className="size-2 rounded-full bg-(--color-line)" />Ngày nghỉ</span></div></div>
}

const BookingBlock = ({ booking, onClick }: { booking: Booking; onClick: () => void }): ReactNode => {
  const start = new Date(booking.startsAt)
  const startMinutes = start.getHours() * 60 + start.getMinutes()
  const top = ((startMinutes - scheduleStart) / 60) * slotHeight
  const height = Math.max((booking.durationMinutes / 60) * slotHeight - 6, 42)
  const tone = booking.status === 'completed' ? 'bg-(--color-success) text-white' : booking.status === 'pending' ? 'border border-(--color-brass) bg-(--color-brass)/75 text-(--color-ink)' : booking.status === 'cancelled' || booking.status === 'no_show' ? 'bg-(--color-muted)/35 text-(--color-muted)' : 'bg-(--color-ink) text-(--color-ivory)'
  return <button type="button" onClick={onClick} className={`absolute inset-x-1 overflow-hidden rounded-md p-2 text-left shadow-sm hover:scale-[1.015] ${tone}`} style={{ top: `${top}px`, height: `${height}px` }}><span className="block truncate text-[0.68rem] font-bold">{formatTime(booking.startsAt)} · {booking.serviceName}</span><span className="mt-1 block truncate text-[0.62rem] opacity-70">{booking.customerName}</span></button>
}

export const BookingDrawer = ({ booking, onClose, onStatusUpdate }: { booking: Booking | null; onClose: () => void; onStatusUpdate: (status: Booking['status']) => Promise<void> }): ReactNode => {
  if (!booking) return null
  const actions: Array<{ status: Booking['status']; label: string; variant: 'brass' | 'outline' }> = booking.status === 'pending' ? [{ status: 'confirmed', label: 'Xác nhận lịch', variant: 'brass' }, { status: 'cancelled', label: 'Từ chối', variant: 'outline' }] : booking.status === 'confirmed' ? [{ status: 'completed', label: 'Đã hoàn thành', variant: 'brass' }, { status: 'no_show', label: 'Không đến', variant: 'outline' }] : []
  return <div className="fixed inset-0 z-50 bg-(--color-ink)/55 backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><aside className="absolute inset-y-0 right-0 w-full max-w-md overflow-y-auto bg-(--color-canvas) p-6 shadow-(--shadow-float) sm:p-8" aria-label="Chi tiết lịch hẹn"><div className="flex items-start justify-between gap-4"><div><p className="text-eyebrow">Booking / {booking.id.slice(-4).toUpperCase()}</p><h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.05em]">Chi tiết lịch hẹn</h2></div><IconButton label="Đóng" onClick={onClose} variant="outline"><X className="size-4" /></IconButton></div><div className="mt-8 rounded-(--radius-card) bg-(--color-ink) p-5 text-(--color-ivory)"><div className="flex items-start gap-3"><span className="grid size-10 place-items-center rounded-full bg-(--color-brass) text-(--color-ink)"><UserRound className="size-4" /></span><div><p className="font-semibold">{booking.customerName}</p><p className="mt-1 text-xs text-white/50">Khách hàng ATELIER</p></div></div><div className="mt-6 space-y-4 border-t border-white/15 pt-5"><div className="flex items-center gap-3"><CalendarDays className="size-4 text-(--color-brass)" /><div><p className="text-xs text-white/45">Ngày & giờ</p><p className="mt-1 text-sm font-semibold">{formatDate(booking.startsAt, { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}</p><p className="mt-1 text-xs text-(--color-brass-soft)">{formatTime(booking.startsAt)} — {formatTime(booking.endsAt)}</p></div></div><div className="flex items-center gap-3"><Clock3 className="size-4 text-(--color-brass)" /><div><p className="text-xs text-white/45">Dịch vụ</p><p className="mt-1 text-sm font-semibold">{booking.serviceName} <span className="font-normal text-white/45">· {formatDuration(booking.durationMinutes)}</span></p></div></div>{booking.customerPhone ? <div className="flex items-center gap-3"><Phone className="size-4 text-(--color-brass)" /><div><p className="text-xs text-white/45">Số điện thoại</p><p className="mt-1 text-sm font-semibold">{booking.customerPhone}</p></div></div> : null}</div></div><div className="mt-6"><p className="text-xs font-bold uppercase tracking-[0.12em] text-(--color-muted)">Trạng thái hiện tại</p><div className="mt-3"><StatusBadge status={booking.status} /></div></div>{booking.notes ? <div className="mt-6 rounded-lg border border-(--color-line) bg-white/45 p-4"><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-(--color-muted)"><FileText className="size-3.5 text-(--color-brass)" />Ghi chú của khách</p><p className="mt-3 text-sm leading-6">{booking.notes}</p></div> : null}{actions.length ? <div className="mt-8 flex flex-col gap-2">{actions.map((action) => <Button key={action.status} type="button" variant={action.variant} onClick={() => void onStatusUpdate(action.status)}>{action.label}<Check className="size-4" /></Button>)}</div> : <p className="mt-8 text-sm leading-6 text-(--color-muted)">Lịch hẹn này không còn thao tác tiếp theo.</p>}</aside></div>
}

export const ScheduleEditor = ({ initialRules, stylistId, onSave }: { initialRules: ScheduleRule[]; stylistId: string; onSave: (rules: ScheduleRule[]) => Promise<void> }): ReactNode => {
  const weekly = Array.from({ length: 7 }, (_, dayOfWeek) => initialRules.find((rule) => rule.dayOfWeek === dayOfWeek) ?? { dayOfWeek, specificDate: null, startTime: dayOfWeek === 0 ? null : '09:00', endTime: dayOfWeek === 0 ? null : '19:00', isDayOff: dayOfWeek === 0 })
  const [rules, setRules] = useState<ScheduleRule[]>(weekly)
  const [overrideDate, setOverrideDate] = useState('')
  const [overrideDayOff, setOverrideDayOff] = useState(true)
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const updateRule = (dayOfWeek: number, patch: Partial<ScheduleRule>): void => setRules((current) => current.map((rule) => rule.dayOfWeek === dayOfWeek ? { ...rule, ...patch } : rule))
  const save = async (): Promise<void> => {
    const invalid = rules.find((rule) => !rule.isDayOff && (!rule.startTime || !rule.endTime || rule.startTime >= rule.endTime))
    if (invalid) { setError('Giờ bắt đầu phải sớm hơn giờ kết thúc.'); return }
    setError(''); setIsSaving(true)
    try {
      const next = [...rules]
      if (overrideDate) next.push({ stylistId, dayOfWeek: null, specificDate: overrideDate, startTime: overrideDayOff ? null : '09:00', endTime: overrideDayOff ? null : '19:00', isDayOff: overrideDayOff })
      await onSave(next)
    } finally { setIsSaving(false) }
  }
  return <div className="max-w-3xl"><div><p className="text-eyebrow">Schedule / Settings</p><h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.05em]">Khung giờ làm việc</h2><p className="mt-2 text-sm leading-6 text-(--color-muted)">Giữ lịch làm việc rõ ràng để khách chỉ nhìn thấy những khung giờ bạn thực sự có mặt.</p></div><div className="mt-8 overflow-hidden rounded-(--radius-card) border border-(--color-line) bg-white/45">{rules.map((rule) => { const day = rule.dayOfWeek ?? 0; return <div key={rule.id ?? day} className="grid gap-3 border-b border-(--color-line) p-4 last:border-b-0 sm:grid-cols-[1fr_auto_1fr_1fr]"><div className="flex items-center gap-3"><span className="grid size-8 place-items-center rounded-full bg-(--color-ink) text-xs font-bold text-(--color-brass)">{day === 0 ? 'CN' : `T${day + 1}`}</span><span className="text-sm font-semibold">{displayDayNames[day]}</span></div><label className="flex items-center gap-2 text-xs text-(--color-muted)"><input type="checkbox" checked={rule.isDayOff} onChange={(event) => updateRule(day, { isDayOff: event.target.checked, startTime: event.target.checked ? null : rule.startTime ?? '09:00', endTime: event.target.checked ? null : rule.endTime ?? '19:00' })} className="size-4 accent-(--color-brass)" />Nghỉ</label><label className={`text-xs font-semibold ${rule.isDayOff ? 'text-(--color-muted)/50' : ''}`}>Bắt đầu<input type="time" disabled={rule.isDayOff} value={rule.startTime ?? ''} onChange={(event) => updateRule(day, { startTime: event.target.value })} className="mt-1 h-10 w-full rounded-lg border border-(--color-line) bg-white/60 px-3 text-sm outline-none focus:border-(--color-brass) disabled:cursor-not-allowed disabled:opacity-40" /></label><label className={`text-xs font-semibold ${rule.isDayOff ? 'text-(--color-muted)/50' : ''}`}>Kết thúc<input type="time" disabled={rule.isDayOff} value={rule.endTime ?? ''} onChange={(event) => updateRule(day, { endTime: event.target.value })} className="mt-1 h-10 w-full rounded-lg border border-(--color-line) bg-white/60 px-3 text-sm outline-none focus:border-(--color-brass) disabled:cursor-not-allowed disabled:opacity-40" /></label></div> })}</div><div className="mt-8 rounded-(--radius-card) border border-dashed border-(--color-line) bg-(--color-canvas-deep)/45 p-5"><p className="text-sm font-semibold">Thêm ngày nghỉ đặc biệt</p><p className="mt-1 text-xs leading-5 text-(--color-muted)">Dùng cho ngày cụ thể khác với lịch tuần.</p><div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"><label className="flex-1 text-xs font-semibold">Ngày<input type="date" value={overrideDate} onChange={(event) => setOverrideDate(event.target.value)} className="mt-1 h-10 w-full rounded-lg border border-(--color-line) bg-white/60 px-3 text-sm outline-none focus:border-(--color-brass)" /></label><label className="flex h-10 items-center gap-2 px-1 text-xs text-(--color-muted)"><input type="checkbox" checked={overrideDayOff} onChange={(event) => setOverrideDayOff(event.target.checked)} className="size-4 accent-(--color-brass)" />Ngày nghỉ</label></div></div>{error ? <p role="alert" className="mt-4 text-sm font-medium text-(--color-danger)">{error}</p> : null}<Button type="button" variant="ink" loading={isSaving} onClick={() => void save()} className="mt-6"><Save className="size-4" />Lưu lịch làm việc</Button></div>
}
