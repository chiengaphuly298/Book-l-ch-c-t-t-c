import { useEffect, useState } from 'react'
import { ArrowRight, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PublicShell } from '../components/layout/Layouts'
import { StylistRail } from '../components/public/PublicSections'
import { Button, Eyebrow, PageLoader } from '../components/ui/Primitives'
import { publicApi } from '../lib/api'
import type { Stylist } from '../types/domain'

function StylistsPage() {
  const [stylists, setStylists] = useState<Stylist[]>([])
  const [isLoading, setIsLoading] = useState(true)
  useEffect(() => { void publicApi.stylists().then(setStylists).finally(() => setIsLoading(false)) }, [])
  return <PublicShell><main><section className="bg-(--color-ink) px-5 py-20 text-(--color-ivory) lg:px-10 lg:py-28"><div className="mx-auto max-w-[1400px]"><Eyebrow dark>The people / ATELIER</Eyebrow><div className="mt-6 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end"><h1 className="text-section-title max-w-3xl leading-[1.2]">Chọn người<br /><span className="text-(--color-brass)">hiểu gu.</span></h1><p className="max-w-md text-sm leading-7 text-white/60 lg:justify-self-end">Mỗi master barber ở đây đều có một thế mạnh riêng. Tìm người có cùng ngôn ngữ thẩm mỹ với bạn.</p></div></div></section><section className="mx-auto max-w-[1400px] px-5 py-20 lg:px-10 lg:py-28"><div>{isLoading ? <PageLoader label="Đang tải đội ngũ..." /> : <StylistRail stylists={stylists} />}</div><div className="mt-16 grid gap-10 border-t border-(--color-line) pt-8 md:grid-cols-2 md:items-end"><div><Eyebrow>Không chắc nên chọn ai?</Eyebrow><h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.05em]">Bắt đầu từ dịch vụ,<br />chúng tôi sẽ gợi ý người phù hợp.</h2></div><div className="flex items-center justify-between gap-5 md:justify-end"><div className="flex items-center gap-2 text-sm text-(--color-muted)"><Star className="size-4 fill-(--color-brass) text-(--color-brass)" /><span>4.9/5 từ hơn 300 lượt đánh giá</span></div><Link to="/book"><Button variant="ink">Đặt lịch <ArrowRight className="size-4" /></Button></Link></div></div></section></main></PublicShell>
}
export default StylistsPage
