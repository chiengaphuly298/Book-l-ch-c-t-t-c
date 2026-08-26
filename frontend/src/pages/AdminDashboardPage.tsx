import { ArrowRight, Check, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../context/AuthContext'
import { adminApi } from '../lib/api'
import type { AdminStats, Booking, Service, Stylist } from '../types/domain'
import { DashboardShell } from '../components/layout/Layouts'
import { AdminKpiTiles, AdminTabNav, BookingTable, BookingTrendChart, ManagementToolbar, ServiceTable, StylistTable } from '../components/admin/AdminSections'
import { Button, ConfirmDialog, Eyebrow, IconButton, PageLoader } from '../components/ui/Primitives'

const emptyStats: AdminStats = { revenueCents: 0, totalBookings: 0, pendingBookings: 0, trend: [] }
type ServiceDraft = { id?: string; name: string; slug: string; description: string; priceCents: number; durationMinutes: number; imageUrl: string | null; isActive: boolean }
type StylistDraft = { id?: string; fullName: string; email: string; phone: string; bio: string; avatarUrl: string | null }
const initialService: ServiceDraft = { name: '', slug: '', description: '', priceCents: 0, durationMinutes: 45, imageUrl: null, isActive: true }
const initialStylist: StylistDraft = { fullName: '', email: '', phone: '', bio: '', avatarUrl: null }
type AdminTab = 'overview' | 'services' | 'stylists' | 'bookings'

function AdminDashboardPage() {
  const { token } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [stats, setStats] = useState<AdminStats>(emptyStats)
  const [services, setServices] = useState<Service[]>([])
  const [stylists, setStylists] = useState<Stylist[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [bookingStatus, setBookingStatus] = useState('all')
  const [serviceDraft, setServiceDraft] = useState<ServiceDraft | null>(null)
  const [stylistDraft, setStylistDraft] = useState<StylistDraft | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'service' | 'stylist'; id: string; label: string } | null>(null)
  const requestedTab = searchParams.get('tab')
  const tab: AdminTab = requestedTab === 'services' || requestedTab === 'stylists' || requestedTab === 'bookings' ? requestedTab : 'overview'

  const load = async (): Promise<void> => {
    setIsLoading(true)
    try {
      const [nextStats, nextState] = await Promise.all([adminApi.stats(token ?? undefined), adminApi.state(token ?? undefined)])
      setStats(nextStats)
      setServices(nextState.services)
      setStylists(nextState.stylists)
      setBookings(nextState.bookings)
    } catch {
      toast.error('Không thể tải dữ liệu quản trị.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { void load() }, [token])

  const changeTab = (next: AdminTab): void => {
    setSearchParams(next === 'overview' ? {} : { tab: next })
    setSearch('')
  }


  const saveService = async (): Promise<void> => {
    if (!serviceDraft || !serviceDraft.name || !serviceDraft.slug || serviceDraft.priceCents <= 0) {
      toast.error('Vui lòng nhập đủ tên, slug và giá dịch vụ.')
      return
    }
    try {
      if (serviceDraft.id) {
        const updated = await adminApi.updateService(serviceDraft.id, serviceDraft, token ?? undefined)
        setServices((current) => current.map((service) => service.id === updated.id ? updated : service))
        toast.success('Đã cập nhật dịch vụ.')
      } else {
        const created = await adminApi.createService(serviceDraft, token ?? undefined)
        setServices((current) => [...current, created])
        toast.success('Đã thêm dịch vụ.')
      }
      setServiceDraft(null)
    } catch { toast.error('Không thể lưu dịch vụ.') }
  }

  const saveStylist = async (): Promise<void> => {
    if (!stylistDraft || !stylistDraft.fullName || (!stylistDraft.id && (!stylistDraft.email || !stylistDraft.phone))) {
      toast.error('Vui lòng nhập đủ thông tin thợ cắt.')
      return
    }
    try {
      if (stylistDraft.id) {
        const updated = await adminApi.updateStylist(stylistDraft.id, { fullName: stylistDraft.fullName, bio: stylistDraft.bio, avatarUrl: stylistDraft.avatarUrl }, token ?? undefined)
        setStylists((current) => current.map((stylist) => stylist.id === updated.id ? updated : stylist))
        toast.success('Đã cập nhật hồ sơ.')
      } else {
        const created = await adminApi.createStylist(stylistDraft, token ?? undefined)
        setStylists((current) => [...current, created])
        toast.success('Đã thêm thợ cắt.')
      }
      setStylistDraft(null)
    } catch { toast.error('Không thể lưu hồ sơ thợ cắt.') }
  }

  const removeTarget = async (): Promise<void> => {
    if (!deleteTarget) return
    try {
      if (deleteTarget.type === 'service') {
        await adminApi.deleteService(deleteTarget.id, token ?? undefined)
        setServices((current) => current.map((service) => service.id === deleteTarget.id ? { ...service, isActive: false } : service))
      } else {
        await adminApi.deleteStylist(deleteTarget.id, token ?? undefined)
        setStylists((current) => current.filter((stylist) => stylist.id !== deleteTarget.id))
      }
      setDeleteTarget(null)
      toast.success('Đã xóa khỏi danh sách.')
    } catch { toast.error('Không thể xóa dữ liệu.') }
  }

  const updateBookingStatus = async (booking: Booking, status: Booking['status']): Promise<void> => {
    try {
      const updated = await adminApi.updateBookingStatus(booking.id, status, token ?? undefined)
      setBookings((current) => current.map((candidate) => candidate.id === updated.id ? { ...candidate, ...updated } : candidate))
      toast.success('Đã cập nhật trạng thái lịch hẹn.')
    } catch { toast.error('Không thể cập nhật trạng thái lịch hẹn.') }
  }

  return (
    <DashboardShell title="Quản trị ATELIER" eyebrow="Admin workspace" active={tab}>
      <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div><Eyebrow>Atelier control / 01</Eyebrow><h2 className="mt-3 font-display text-4xl font-semibold tracking-[-0.05em] md:text-6xl">Mọi chi tiết,<br /><span className="text-(--color-brass)">đúng nhịp.</span></h2><p className="mt-4 max-w-lg text-sm leading-6 text-(--color-muted)">Theo dõi hoạt động trong tiệm, giữ menu luôn đúng và để mỗi lịch hẹn có một trải nghiệm liền mạch.</p></div>
        <div className="hidden items-center gap-2 text-xs font-semibold text-(--color-muted) md:flex"><span className="size-2 animate-pulse rounded-full bg-(--color-success)" />Hệ thống đang hoạt động</div>
      </div>
      <AdminTabNav active={tab} onChange={changeTab} />
      {isLoading ? <PageLoader label="Đang tải workspace..." /> : <div className="mt-8">
        {tab === 'overview' ? <Overview stats={stats} bookings={bookings} onBookings={() => changeTab('bookings')} /> : null}
        {tab === 'services' ? <div><ManagementToolbar search={search} onSearch={setSearch} actionLabel="Thêm dịch vụ" onAction={() => setServiceDraft(initialService)} /><div className="mt-6">{serviceDraft ? <ServiceForm draft={serviceDraft} onChange={setServiceDraft} onCancel={() => setServiceDraft(null)} onSave={() => void saveService()} /> : null}<ServiceTable services={services} search={search} onEdit={(service) => setServiceDraft({ ...service })} onDelete={(service) => setDeleteTarget({ type: 'service', id: service.id, label: service.name })} /></div></div> : null}
        {tab === 'stylists' ? <div><ManagementToolbar search={search} onSearch={setSearch} actionLabel="Thêm thợ cắt" onAction={() => setStylistDraft(initialStylist)} /><div className="mt-6">{stylistDraft ? <StylistForm draft={stylistDraft} onChange={setStylistDraft} onCancel={() => setStylistDraft(null)} onSave={() => void saveStylist()} /> : null}<StylistTable stylists={stylists} search={search} onEdit={(stylist) => setStylistDraft({ id: stylist.id, fullName: stylist.fullName, email: '', phone: '', bio: stylist.bio, avatarUrl: stylist.avatarUrl })} onDelete={(stylist) => setDeleteTarget({ type: 'stylist', id: stylist.id, label: stylist.fullName })} /></div></div> : null}
        {tab === 'bookings' ? <div><ManagementToolbar search={search} onSearch={setSearch} actionLabel="Đặt lịch mới" onAction={() => changeTab('overview')}><select value={bookingStatus} onChange={(event) => setBookingStatus(event.target.value)} className="h-11 rounded-lg border border-(--color-line) bg-white/45 px-3 text-sm outline-none focus:border-(--color-brass)"><option value="all">Tất cả trạng thái</option><option value="pending">Chờ xác nhận</option><option value="confirmed">Đã xác nhận</option><option value="completed">Hoàn thành</option><option value="cancelled">Đã hủy</option><option value="no_show">Không đến</option></select></ManagementToolbar><div className="mt-6"><BookingTable bookings={bookings} search={search} status={bookingStatus} onStatusChange={(booking, next) => void updateBookingStatus(booking, next)} /></div></div> : null}
      </div>}
      <ConfirmDialog open={Boolean(deleteTarget)} title="Xóa khỏi danh sách?" description={`Bạn sắp xóa “${deleteTarget?.label ?? ''}”. Dữ liệu lịch sử liên quan sẽ không bị xóa.`} confirmLabel="Xóa" destructive onCancel={() => setDeleteTarget(null)} onConfirm={() => void removeTarget()} />
    </DashboardShell>
  )
}

const Overview = ({ stats, bookings, onBookings }: { stats: AdminStats; bookings: Booking[]; onBookings: () => void }): ReactNode => <div className="space-y-5"><AdminKpiTiles stats={stats} /><div className="grid gap-5 lg:grid-cols-[1.35fr_0.65fr]"><BookingTrendChart stats={stats} /><div className="rounded-(--radius-card) bg-(--color-ink) p-6 text-(--color-ivory)"><p className="text-eyebrow text-(--color-brass-soft)">Next / Today</p><h3 className="mt-3 font-display text-3xl font-semibold tracking-[-0.05em]">Lịch cần<br />chú ý.</h3><div className="mt-8 space-y-3">{bookings.filter((booking) => booking.status === 'pending' || booking.status === 'confirmed').slice(0, 3).map((booking) => <div key={booking.id} className="flex items-center justify-between gap-3 border-t border-white/15 pt-3"><div><p className="text-sm font-semibold">{booking.customerName}</p><p className="mt-1 text-xs text-white/45">{booking.serviceName} · {booking.stylistName}</p></div><span className="text-xs text-(--color-brass-soft)">{new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit' }).format(new Date(booking.startsAt))}</span></div>)}{!bookings.some((booking) => booking.status === 'pending' || booking.status === 'confirmed') ? <p className="text-sm text-white/50">Không có lịch đang chờ.</p> : null}</div><button type="button" onClick={onBookings} className="mt-8 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-(--color-brass-soft)">Mở danh sách lịch <ArrowRight className="size-4" /></button></div></div></div>

const FormShell = ({ title, children, onCancel, onSave }: { title: string; children: ReactNode; onCancel: () => void; onSave: () => void }): ReactNode => <div className="mb-6 rounded-(--radius-card) border border-(--color-brass)/35 bg-(--color-brass)/8 p-5"><div className="flex items-center justify-between gap-3"><p className="font-display text-2xl font-semibold">{title}</p><IconButton label="Đóng form" onClick={onCancel}><X className="size-4" /></IconButton></div>{children}<div className="mt-5 flex justify-end gap-2"><Button variant="outline" onClick={onCancel}>Hủy</Button><Button variant="brass" onClick={onSave}><Check className="size-4" />Lưu thay đổi</Button></div></div>

const inputClass = 'mt-1 h-11 w-full rounded-lg border border-(--color-line) bg-white/60 px-3 text-sm outline-none focus:border-(--color-brass)'
const ServiceForm = ({ draft, onChange, onCancel, onSave }: { draft: ServiceDraft; onChange: (draft: ServiceDraft) => void; onCancel: () => void; onSave: () => void }): ReactNode => <FormShell title={draft.id ? 'Chỉnh sửa dịch vụ' : 'Thêm dịch vụ'} onCancel={onCancel} onSave={onSave}><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-xs font-semibold">Tên dịch vụ<input value={draft.name} onChange={(event) => onChange({ ...draft, name: event.target.value })} className={inputClass} placeholder="Signature Cut" /></label><label className="text-xs font-semibold">Slug<input value={draft.slug} onChange={(event) => onChange({ ...draft, slug: event.target.value })} className={inputClass} placeholder="signature-cut" /></label><label className="text-xs font-semibold">Giá (VND)<input type="number" value={draft.priceCents / 100 || ''} onChange={(event) => onChange({ ...draft, priceCents: Number(event.target.value) * 100 })} className={inputClass} placeholder="280000" /></label><label className="text-xs font-semibold">Thời lượng (phút)<input type="number" value={draft.durationMinutes} onChange={(event) => onChange({ ...draft, durationMinutes: Number(event.target.value) })} className={inputClass} /></label><label className="text-xs font-semibold sm:col-span-2">Mô tả<textarea value={draft.description} onChange={(event) => onChange({ ...draft, description: event.target.value })} rows={3} className="mt-1 w-full resize-none rounded-lg border border-(--color-line) bg-white/60 px-3 py-2 text-sm outline-none focus:border-(--color-brass)" /></label></div></FormShell>

const StylistForm = ({ draft, onChange, onCancel, onSave }: { draft: StylistDraft; onChange: (draft: StylistDraft) => void; onCancel: () => void; onSave: () => void }): ReactNode => <FormShell title={draft.id ? 'Chỉnh sửa hồ sơ' : 'Thêm thợ cắt'} onCancel={onCancel} onSave={onSave}><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-xs font-semibold">Họ và tên<input value={draft.fullName} onChange={(event) => onChange({ ...draft, fullName: event.target.value })} className={inputClass} placeholder="Lê Minh Quân" /></label><label className="text-xs font-semibold">Email<input type="email" value={draft.email} onChange={(event) => onChange({ ...draft, email: event.target.value })} className={inputClass} placeholder="stylist@atelier.local" /></label><label className="text-xs font-semibold">Số điện thoại<input type="tel" value={draft.phone} onChange={(event) => onChange({ ...draft, phone: event.target.value })} className={inputClass} placeholder="0909 123 456" /></label><label className="text-xs font-semibold">Ảnh đại diện URL<input type="url" value={draft.avatarUrl ?? ''} onChange={(event) => onChange({ ...draft, avatarUrl: event.target.value || null })} className={inputClass} placeholder="https://..." /></label><label className="text-xs font-semibold sm:col-span-2">Giới thiệu<textarea value={draft.bio} onChange={(event) => onChange({ ...draft, bio: event.target.value })} rows={3} className="mt-1 w-full resize-none rounded-lg border border-(--color-line) bg-white/60 px-3 py-2 text-sm outline-none focus:border-(--color-brass)" /></label></div></FormShell>

export default AdminDashboardPage
