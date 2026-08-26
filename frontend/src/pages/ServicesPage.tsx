import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PublicShell } from '../components/layout/Layouts'
import { ServiceMasonry } from '../components/public/PublicSections'
import { Button, Eyebrow, PageLoader } from '../components/ui/Primitives'
import { publicApi } from '../lib/api'
import type { Service } from '../types/domain'

function ServicesPage() {
  const [services, setServices] = useState<Service[]>([])
  const [isLoading, setIsLoading] = useState(true)
  useEffect(() => { void publicApi.services().then(setServices).finally(() => setIsLoading(false)) }, [])
  return <PublicShell><main><section className="bg-(--color-ink) px-5 py-20 text-(--color-ivory) lg:px-10 lg:py-28"><div className="mx-auto max-w-[1400px]"><Eyebrow dark>Menu / ATELIER</Eyebrow><div className="mt-6 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end"><h1 className="text-section-title max-w-3xl">Dịch vụ được<br /><span className="text-(--color-brass)">chọn lọc.</span></h1><p className="max-w-md text-sm leading-7 text-white/60 lg:justify-self-end">Không phải mọi trải nghiệm đều cần nhiều hơn. Chỉ cần đúng kỹ thuật, đúng sản phẩm và đúng người thực hiện.</p></div></div></section><section className="mx-auto max-w-[1400px] px-5 py-20 lg:px-10 lg:py-28"><div className="mb-12 flex flex-col justify-between gap-5 border-b border-(--color-line) pb-6 sm:flex-row sm:items-end"><div><Eyebrow>01 / Menu</Eyebrow><h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.05em]">Chọn ritual của bạn.</h2></div><p className="max-w-sm text-sm leading-6 text-(--color-muted)">Tất cả giá đã bao gồm tư vấn, gội nhẹ và styling hoàn thiện.</p></div>{isLoading ? <PageLoader /> : services.length ? <ServiceMasonry services={services} /> : <p className="text-sm text-(--color-muted)">Chưa có dịch vụ.</p>}<div className="mt-16 flex flex-col items-start justify-between gap-5 border-t border-(--color-line) pt-6 sm:flex-row sm:items-center"><p className="text-sm text-(--color-muted)">Đã biết mình cần gì?</p><Link to="/book"><Button variant="ink">Đặt lịch ngay <ArrowRight className="size-4" /></Button></Link></div></section></main></PublicShell>
}
export default ServicesPage
