import { ArrowLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { assets, assetAlt } from '../data/assets'
import { PublicNav } from '../components/layout/Layouts'
import { BookingWizard } from '../components/booking/BookingWizard'
import { PageLoader } from '../components/ui/Primitives'
import { publicApi } from '../lib/api'
import type { Service, Stylist } from '../types/domain'

function BookingPage() {
  const [services, setServices] = useState<Service[]>([])
  const [stylists, setStylists] = useState<Stylist[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  useEffect(() => { void Promise.all([publicApi.services(), publicApi.stylists()]).then(([nextServices, nextStylists]) => { setServices(nextServices); setStylists(nextStylists) }).catch(() => toast.error('Không thể tải dữ liệu đặt lịch.')).finally(() => setIsLoading(false)) }, [])
  return <div className="min-h-screen overflow-x-clip bg-(--color-ink)"><PublicNav /><div className="relative"><div className="absolute inset-0 overflow-hidden"><img src={assets.bookingBackdropUrl} alt={assetAlt.backdrop} className="size-full object-cover opacity-15 blur-sm" /><div className="absolute inset-0 bg-(--color-ink)/75" /></div><div className="relative"><div className="mx-auto flex max-w-[1400px] items-center justify-between px-5 pt-6 lg:px-10"><Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold text-white/55 hover:text-(--color-brass-soft)"><ArrowLeft className="size-3.5" />Về trang chủ</Link><span className="text-eyebrow text-white/35">Online appointment / 2026</span></div>{isLoading ? <div className="mx-auto max-w-[1400px] px-5 py-20 lg:px-10"><PageLoader label="Đang chuẩn bị menu..." /></div> : <BookingWizard services={services} stylists={stylists} initialServiceId={searchParams.get('service') ?? undefined} initialStylistId={searchParams.get('stylist') ?? undefined} onRequireLogin={() => navigate('/login', { state: { from: '/book' } })} />}</div></div><div className="mx-auto flex max-w-[1400px] justify-between px-5 pb-8 text-[0.64rem] uppercase tracking-[0.13em] text-white/30 lg:px-10"><span>ATELIER / Refined grooming</span><span className="hidden sm:block">Thanh toán tại tiệm</span></div></div>
}
export default BookingPage
