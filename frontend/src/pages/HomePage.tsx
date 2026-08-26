import { ArrowDown, ArrowRight, Check, MapPin, Play, Quote, Scissors } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { assets, assetAlt } from '../data/assets'
import { publicApi } from '../lib/api'
import type { Service, Stylist } from '../types/domain'
import { PublicShell } from '../components/layout/Layouts'
import { BookingCta, ServiceMasonry, StylistRail, TrustStrip } from '../components/public/PublicSections'
import { Button, Eyebrow, PageLoader, SectionHeader } from '../components/ui/Primitives'

function HomePage() {
  const [services, setServices] = useState<Service[]>([])
  const [stylists, setStylists] = useState<Stylist[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true
    void Promise.all([publicApi.services(), publicApi.stylists()]).then(([nextServices, nextStylists]) => {
      if (!active) return
      setServices(nextServices)
      setStylists(nextStylists)
    }).finally(() => { if (active) setIsLoading(false) })
    return () => { active = false }
  }, [])

  return (
    <PublicShell>
      <main>
        <section className="relative overflow-hidden bg-(--color-ink) text-(--color-ivory)">
          <div className="absolute inset-0 opacity-10 surface-grid" />
          <div className="relative mx-auto grid min-h-[calc(100svh-74px)] max-w-[1400px] items-center gap-12 px-5 py-16 lg:grid-cols-[1.2fr_0.8fr] lg:px-10 lg:py-20">
            <div className="relative z-10 max-w-2xl lg:-mr-24">
              <div className="flex items-center gap-3"><span className="h-px w-10 bg-(--color-brass)" /><Eyebrow dark>HCMC / House of form</Eyebrow></div>
              <h1 className="mt-7 text-display text-[clamp(4.5rem,12vw,10.5rem)]">Refined<br /><span className="text-(--color-brass)">Grooming.</span></h1>
              <p className="mt-8 max-w-md text-base leading-7 text-white/65 md:text-lg">Trải nghiệm barber cao cấp tại Việt Nam — nơi mỗi đường cắt được cân nhắc như một chi tiết trong phong cách của bạn.</p>
              <div className="mt-9 flex flex-wrap items-center gap-3"><Link to="/book"><Button variant="brass">Đặt lịch ngay <ArrowRight className="size-4" /></Button></Link><Link to="/services" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-5 text-sm font-semibold text-white/75 hover:border-(--color-brass) hover:text-(--color-brass-soft)">Khám phá dịch vụ <ArrowDown className="size-4" /></Link></div>
              <div className="mt-16 grid max-w-md grid-cols-3 border-t border-white/15 pt-5"><div><p className="font-display text-2xl text-(--color-brass-soft)">4.9</p><p className="mt-1 text-[0.65rem] uppercase tracking-[0.12em] text-white/45">Đánh giá</p></div><div className="border-l border-white/15 pl-4"><p className="font-display text-2xl text-(--color-brass-soft)">3k+</p><p className="mt-1 text-[0.65rem] uppercase tracking-[0.12em] text-white/45">Lịch hẹn</p></div><div className="border-l border-white/15 pl-4"><p className="font-display text-2xl text-(--color-brass-soft)">01</p><p className="mt-1 text-[0.65rem] uppercase tracking-[0.12em] text-white/45">Không gian</p></div></div>
            </div>
            <div className="relative aspect-[0.78] min-h-[34rem] overflow-hidden rounded-[1rem] border border-white/15 bg-white/5 lg:aspect-[0.8] lg:min-h-[44rem]">
              <video autoPlay muted loop playsInline preload="metadata" poster={assets.heroPosterUrl} className="size-full object-cover opacity-85" aria-label={assetAlt.hero}><source src={assets.heroVideoUrl} type="video/mp4" /></video>
              <div className="absolute inset-0 bg-gradient-to-t from-(--color-ink)/80 via-transparent to-(--color-ink)/10" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 md:p-7"><div><p className="text-eyebrow text-(--color-brass-soft)">The ritual</p><p className="mt-2 max-w-xs font-display text-2xl leading-tight">Một giờ dành riêng cho bạn.</p></div><span className="grid size-12 place-items-center rounded-full border border-(--color-brass) bg-(--color-ink)/50 text-(--color-brass) backdrop-blur-sm"><Play className="ml-0.5 size-4 fill-current" /></span></div>
              <span className="absolute right-5 top-5 text-eyebrow text-white/55 [writing-mode:vertical-rl]">Slow down / look sharp</span>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1400px] px-5 py-10 lg:px-10 lg:py-0"><TrustStrip /></section>

        <section className="mx-auto max-w-[1400px] px-5 py-24 lg:px-10 lg:py-32">
          <SectionHeader eyebrow="01 / Dịch vụ" title="Mỗi dịch vụ là một ritual." description="Từ một đường fade chính xác đến một lần cạo khăn nóng chậm rãi — chọn trải nghiệm phù hợp với nhịp sống và phong cách của bạn." action={<Link to="/services"><Button variant="outline">Xem tất cả <ArrowRight className="size-4" /></Button></Link>} />
          <div className="mt-12">{isLoading ? <PageLoader /> : <ServiceMasonry services={services} limit={4} />}</div>
        </section>

        <section className="bg-(--color-ink) px-5 py-24 text-(--color-ivory) lg:px-10 lg:py-32">
          <div className="mx-auto max-w-[1400px]"><SectionHeader eyebrow="02 / Đội ngũ" title="Những người tạo nên form." description="Mỗi master barber tại ATELIER có một ngôn ngữ riêng. Bạn chọn gu, chúng tôi hoàn thiện nó." action={<Link to="/stylists" className="inline-flex items-center gap-2 text-sm font-semibold text-(--color-brass-soft) hover:text-(--color-ivory)">Gặp cả đội <ArrowRight className="size-4" /></Link>} /><div className="mt-12">{isLoading ? <PageLoader label="Đang tải đội ngũ..." /> : <StylistRail stylists={stylists} />}</div></div>
        </section>

        <section className="mx-auto grid max-w-[1400px] gap-12 px-5 py-24 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:px-10 lg:py-32">
          <div><Eyebrow>03 / Không gian</Eyebrow><h2 className="mt-4 text-section-title leading-[1.2]">Một khoảng dừng giữa thành phố.</h2><p className="mt-6 max-w-lg text-base leading-7 text-(--color-muted)">ATELIER được tạo ra để bạn bước vào với một nhịp, và bước ra với một nhịp khác. Vật liệu ấm, ánh sáng dịu, âm thanh vừa đủ.</p><div className="mt-8 flex flex-col gap-3 text-sm font-semibold"><span className="flex items-center gap-3"><Check className="size-4 text-(--color-brass)" />Không gian riêng tư, không vội vàng</span><span className="flex items-center gap-3"><Check className="size-4 text-(--color-brass)" />Tư vấn form theo khuôn mặt và thói quen</span><span className="flex items-center gap-3"><Check className="size-4 text-(--color-brass)" />Sản phẩm styling được tuyển chọn</span></div><div className="mt-9 flex items-center gap-3 text-sm text-(--color-muted)"><MapPin className="size-4 text-(--color-brass)" />24 Lê Thánh Tôn, Quận 1, TP. Hồ Chí Minh</div></div>
          <div className="grid grid-cols-2 gap-3"><div className="relative col-span-2 h-64 overflow-hidden rounded-(--radius-card) bg-(--color-ink) md:h-80"><img src={assets.chairImageUrl} alt={assetAlt.chair} loading="lazy" className="size-full object-cover opacity-90" /><div className="absolute inset-0 bg-gradient-to-t from-(--color-ink)/60 to-transparent" /><span className="absolute bottom-5 left-5 text-eyebrow text-(--color-brass-soft)">The chair / 01</span></div><div className="relative h-44 overflow-hidden rounded-(--radius-card) bg-(--color-ink) md:h-56"><img src={assets.razorImageUrl} alt={assetAlt.razor} loading="lazy" className="size-full object-cover opacity-90" /></div><div className="flex h-44 flex-col justify-between rounded-(--radius-card) bg-(--color-brass) p-5 text-(--color-ink) md:h-56"><Scissors className="size-5" /><p className="font-display text-3xl leading-none">Stay<br />sharp.</p><span className="text-eyebrow text-(--color-ink)/60">ATELIER / 2026</span></div></div>
        </section>

        <section className="border-t border-(--color-line) bg-(--color-canvas-deep) px-5 py-20 lg:px-10"><div className="mx-auto max-w-[1400px]"><div className="grid gap-8 md:grid-cols-[1fr_2fr] md:items-end"><div><Eyebrow>04 / Lời khách</Eyebrow><h2 className="mt-4 font-display text-4xl font-semibold tracking-[-0.05em] md:text-5xl">Được kể lại<br />bằng trải nghiệm.</h2></div><div className="grid gap-4 sm:grid-cols-2"><figure className="rounded-(--radius-card) bg-(--color-canvas) p-5"><Quote className="size-5 text-(--color-brass)" /><blockquote className="mt-5 text-sm leading-6">“Quân hiểu đúng điều mình muốn ngay từ lần tư vấn đầu tiên. Đường fade rất sạch, không gian cũng cực kỳ dễ chịu.”</blockquote><figcaption className="mt-5 text-xs font-bold uppercase tracking-[0.12em] text-(--color-muted)">— Gia Huy / Classic Fade</figcaption></figure><figure className="rounded-(--radius-card) bg-(--color-ink) p-5 text-(--color-ivory)"><Quote className="size-5 text-(--color-brass)" /><blockquote className="mt-5 text-sm leading-6 text-white/70">“Một ritual đúng nghĩa. Mình thích cách Bảo không cố làm quá, chỉ làm đúng form phù hợp.”</blockquote><figcaption className="mt-5 text-xs font-bold uppercase tracking-[0.12em] text-white/45">— Minh Khang / Signature Cut</figcaption></figure></div></div><div className="mt-12 flex flex-col items-start justify-between gap-5 border-t border-(--color-line) pt-6 sm:flex-row sm:items-center"><p className="text-sm text-(--color-muted)">Sẵn sàng cho phiên bản gọn gàng hơn của bạn?</p><BookingCta /></div></div></section>
      </main>
    </PublicShell>
  )
}

export default HomePage
