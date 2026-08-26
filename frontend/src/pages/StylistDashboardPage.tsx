import { CalendarDays, Settings2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../context/AuthContext'
import { stylistApi } from '../lib/api'
import type { Booking, ScheduleRule } from '../types/domain'
import { DashboardShell } from '../components/layout/Layouts'
import { BookingDrawer, ScheduleEditor, WeekCalendar, addDays, dateKey, getMonday } from '../components/stylist/StylistSections'
import { Button, PageLoader } from '../components/ui/Primitives'

function StylistDashboardPage() {
  const { user, token } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [weekStart, setWeekStart] = useState(() => getMonday(new Date()))
  const [bookings, setBookings] = useState<Booking[]>([])
  const [schedules, setSchedules] = useState<ScheduleRule[]>([])
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const view = searchParams.get('view') === 'settings' ? 'settings' : 'schedule'
  const stylistId = user?.stylistId ?? ''
  const from = dateKey(weekStart)
  const to = dateKey(addDays(weekStart, 6))

  const load = async (): Promise<void> => {
    if (!stylistId) return
    setIsLoading(true)
    try {
      const [nextBookings, nextSchedules] = await Promise.all([stylistApi.bookings(stylistId, from, to, token ?? undefined), stylistApi.schedules(stylistId, token ?? undefined)])
      setBookings(nextBookings)
      setSchedules(nextSchedules)
      setSelectedBooking((current) => current ? nextBookings.find((booking) => booking.id === current.id) ?? null : null)
    } catch { toast.error('Không thể tải lịch làm việc.') } finally { setIsLoading(false) }
  }

  useEffect(() => { void load() }, [from, stylistId, to, token])

  const updateStatus = async (status: Booking['status']): Promise<void> => {
    if (!selectedBooking) return
    try {
      const updated = await stylistApi.updateStatus(selectedBooking.id, stylistId, status, token ?? undefined)
      setBookings((current) => current.map((booking) => booking.id === updated.id ? { ...booking, ...updated } : booking))
      setSelectedBooking((current) => current ? { ...current, ...updated } : null)
      toast.success('Đã cập nhật trạng thái.')
      if (status === 'cancelled' || status === 'completed' || status === 'no_show') setSelectedBooking(null)
    } catch { toast.error('Không thể cập nhật trạng thái lịch hẹn.') }
  }

  const saveSchedules = async (rules: ScheduleRule[]): Promise<void> => {
    try { const next = await stylistApi.updateSchedules(stylistId, rules, token ?? undefined); setSchedules(next); toast.success('Đã lưu lịch làm việc.') }
    catch { toast.error('Không thể lưu lịch làm việc.') }
  }

  const headline = useMemo(() => bookings.filter((booking) => booking.status === 'pending').length, [bookings])
  return <DashboardShell title={view === 'settings' ? 'Khung giờ làm việc' : 'Lịch làm việc'} eyebrow={view === 'settings' ? 'Schedule editor' : 'Stylist workspace'} active={view === 'settings' ? 'settings' : 'schedule'} actions={headline ? <span className="rounded-full bg-(--color-brass)/15 px-3 py-2 text-xs font-bold text-(--color-warning)">{headline} lịch chờ xác nhận</span> : undefined}><div className="mb-8 flex flex-col justify-between gap-5 border-b border-(--color-line) pb-7 md:flex-row md:items-end"><div><p className="text-eyebrow">{view === 'settings' ? 'Your hours / 02' : 'This week / 01'}</p><h2 className="mt-3 font-display text-4xl font-semibold tracking-[-0.05em] md:text-5xl">{view === 'settings' ? 'Lịch làm việc có chủ đích.' : <>Xin chào, <span className="text-(--color-brass)">{user?.fullName.split(' ').slice(-1)[0]}.</span></>}</h2><p className="mt-4 max-w-lg text-sm leading-6 text-(--color-muted)">{view === 'settings' ? 'Điều chỉnh giờ mở cửa theo từng ngày hoặc thêm ngày nghỉ đặc biệt.' : 'Một tuần rõ ràng để bạn tập trung vào điều quan trọng nhất: tạo ra những form đẹp.'}</p></div><Button variant={view === 'settings' ? 'ink' : 'outline'} onClick={() => setSearchParams(view === 'settings' ? {} : { view: 'settings' })}>{view === 'settings' ? <><CalendarDays className="size-4" />Xem lịch tuần</> : <><Settings2 className="size-4" />Chỉnh khung giờ</>}</Button></div>{view === 'settings' ? isLoading ? <PageLoader /> : <ScheduleEditor initialRules={schedules} stylistId={stylistId} onSave={saveSchedules} /> : isLoading ? <PageLoader label="Đang tải lịch tuần..." /> : <WeekCalendar weekStart={weekStart} bookings={bookings} schedules={schedules} onBookingClick={setSelectedBooking} onPrevious={() => setWeekStart((value) => addDays(value, -7))} onNext={() => setWeekStart((value) => addDays(value, 7))} onToday={() => setWeekStart(getMonday(new Date()))} />}<BookingDrawer booking={selectedBooking} onClose={() => setSelectedBooking(null)} onStatusUpdate={updateStatus} /></DashboardShell>
}
export default StylistDashboardPage
