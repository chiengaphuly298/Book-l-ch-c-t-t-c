import { CalendarDays, Plus, UserRound } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../context/AuthContext'
import { AppointmentDetail, AppointmentList } from '../components/customer/CustomerSections'
import { ConfirmDialog, Button, EmptyState } from '../components/ui/Primitives'
import { PublicShell } from '../components/layout/Layouts'
import { bookingApi } from '../lib/api'
import type { AppointmentFilter, Booking } from '../types/domain'

const filters: Array<{ value: AppointmentFilter; label: string }> = [{ value: 'all', label: 'Tất cả' }, { value: 'upcoming', label: 'Sắp tới' }, { value: 'completed', label: 'Đã hoàn thành' }, { value: 'cancelled', label: 'Đã hủy' }]

function CustomerAccountPage() {
  const { user, token } = useAuth()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [filter, setFilter] = useState<AppointmentFilter>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [cancelId, setCancelId] = useState<string | null>(null)

  const loadBookings = async (): Promise<void> => {
    if (!user) return
    setIsLoading(true)
    try { const next = await bookingApi.mine(user.id, token ?? undefined); setBookings(next); setSelectedId((current) => current && next.some((booking) => booking.id === current) ? current : next[0]?.id ?? null) } catch { toast.error('Không thể tải lịch hẹn của bạn.') } finally { setIsLoading(false) }
  }
  useEffect(() => { void loadBookings() }, [token, user])

  const filteredBookings = useMemo(() => bookings.filter((booking) => {
    if (filter === 'all') return true
    if (filter === 'upcoming') return ['pending', 'confirmed'].includes(booking.status) && new Date(booking.startsAt) > new Date()
    if (filter === 'completed') return booking.status === 'completed'
    return ['cancelled', 'no_show'].includes(booking.status)
  }), [bookings, filter])
  const selected = filteredBookings.find((booking) => booking.id === selectedId) ?? filteredBookings[0]
  const cancelBooking = async (): Promise<void> => {
    if (!user || !cancelId) return
    try { await bookingApi.cancel(cancelId, user.id, token ?? undefined); toast.success('Đã hủy lịch hẹn.'); setCancelId(null); await loadBookings() } catch { toast.error('Lịch hẹn không thể hủy ở trạng thái hiện tại.') }
  }
  const submitReview = async (rating: number, comment: string): Promise<void> => {
    if (!user || !selected) return
    await bookingApi.review(selected.id, user.id, rating, comment, token ?? undefined)
    toast.success('Cảm ơn bạn đã đánh giá.')
    await loadBookings()
  }

  return <PublicShell><main className="mx-auto max-w-[1400px] px-5 py-16 lg:px-10 lg:py-24"><div className="flex flex-col justify-between gap-7 border-b border-(--color-line) pb-8 md:flex-row md:items-end"><div><p className="text-eyebrow">My atelier / Customer</p><h1 className="mt-3 font-display text-5xl font-semibold tracking-[-0.055em] md:text-7xl">Xin chào,<br /><span className="text-(--color-brass)">{user?.fullName.split(' ').slice(-1)[0]}.</span></h1><p className="mt-5 max-w-md text-sm leading-6 text-(--color-muted)">Mọi lịch hẹn, mọi ritual và những lần bạn đã tin tưởng ATELIER đều nằm ở đây.</p></div><div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-full bg-(--color-ink) text-(--color-brass)"><UserRound className="size-5" /></span><div><p className="text-sm font-semibold">{user?.email}</p><p className="mt-1 text-xs text-(--color-muted)">{bookings.length} lịch hẹn trong hồ sơ</p></div></div></div><div className="mt-10 flex flex-col gap-5 border-b border-(--color-line) pb-5 sm:flex-row sm:items-center sm:justify-between"><div className="scrollbar-hidden flex gap-2 overflow-x-auto">{filters.map((item) => <button type="button" key={item.value} onClick={() => setFilter(item.value)} className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-[0.1em] ${filter === item.value ? 'border-(--color-ink) bg-(--color-ink) text-(--color-ivory)' : 'border-(--color-line) text-(--color-muted) hover:border-(--color-brass)'}`}>{item.label}</button>)}</div><Link to="/book"><Button variant="brass"><Plus className="size-4" />Đặt ritual mới</Button></Link></div><section className="mt-8 grid gap-5 lg:grid-cols-[0.7fr_1.3fr]"><div>{isLoading ? <div className="flex min-h-48 items-center justify-center text-sm text-(--color-muted)">Đang tải lịch hẹn...</div> : filteredBookings.length ? <AppointmentList bookings={filteredBookings} selectedId={selected?.id ?? null} onSelect={(booking) => setSelectedId(booking.id)} /> : <EmptyState title="Không có lịch trong mục này" description="Đổi bộ lọc hoặc bắt đầu một ritual mới cùng ATELIER." action={<Link to="/book"><Button variant="ink">Đặt lịch ngay</Button></Link>} />}</div><div>{selected ? <AppointmentDetail booking={selected} onCancel={() => setCancelId(selected.id)} onReview={submitReview} /> : <div className="flex min-h-full flex-col items-center justify-center rounded-(--radius-card) border border-dashed border-(--color-line) p-8 text-center"><CalendarDays className="size-7 text-(--color-brass)" /><p className="mt-4 font-display text-2xl font-semibold">Chọn một lịch hẹn</p><p className="mt-2 max-w-xs text-sm leading-6 text-(--color-muted)">Chi tiết, ghi chú và đánh giá của bạn sẽ hiện ở đây.</p></div>}</div></section></main><ConfirmDialog open={Boolean(cancelId)} title="Hủy lịch hẹn?" description="Lịch hẹn sẽ được chuyển sang trạng thái đã hủy. Bạn vẫn có thể đặt một khung giờ mới bất cứ lúc nào." confirmLabel="Hủy lịch" destructive onCancel={() => setCancelId(null)} onConfirm={() => void cancelBooking()} /></PublicShell>
}
export default CustomerAccountPage
