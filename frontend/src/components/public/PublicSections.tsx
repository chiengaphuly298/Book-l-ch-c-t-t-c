import { ArrowRight, Clock3, Scissors, Star, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { assets } from '../../data/assets'
import { formatDuration, formatVnd } from '../../lib/formatters'
import type { Service, Stylist } from '../../types/domain'
import { Button, SectionHeader } from '../ui/Primitives'

export const serviceImage = (service: Service): string => service.imageUrl ?? assets.chairImageUrl

const serviceAlt = (service: Service): string => {
  const attribution = service.imageUrl === assets.razorImageUrl ? 'Erik Mclean on Pexels' : service.imageUrl === assets.towelImageUrl ? 'Gustavo Fring on Pexels' : 'cottonbro studio on Pexels'
  return `${service.name}, dịch vụ tại ATELIER, ${attribution}`
}

const stylistAlt = (stylist: Stylist): string => {
  const attribution = stylist.avatarUrl === assets.stylistBaoImage ? 'HUỲNH DŨNG on Pexels' : stylist.avatarUrl === assets.stylistKhoaImage ? 'Ben Khatry on Pexels' : 'Ej Agumbay on Pexels'
  return `${stylist.fullName}, stylist tại ATELIER, ${attribution}`
}

export const ServiceCard = ({ service, index = 0, compact = false }: { service: Service; index?: number; compact?: boolean }): React.ReactNode => {
  const image = serviceImage(service)
  return (
    <article className={`group relative overflow-hidden rounded-(--radius-card) ${compact ? 'min-h-72' : index % 3 === 1 ? 'min-h-[27rem]' : index % 3 === 2 ? 'min-h-[21rem]' : 'min-h-[24rem]'}`}>
      <img src={image} alt={serviceAlt(service)} loading="lazy" className="absolute inset-0 size-full object-cover grayscale-[0.25] transition duration-700 group-hover:scale-105 group-hover:grayscale-0" />
      <div className="absolute inset-0 bg-gradient-to-t from-(--color-ink) via-(--color-ink)/35 to-transparent" />
      <div className="relative flex h-full flex-col justify-between p-5 text-(--color-ivory) md:p-6">
        <div className="flex items-start justify-between gap-3"><span className="grid size-9 place-items-center rounded-full border border-white/25 bg-(--color-ink)/25 backdrop-blur-sm"><Scissors className="size-4 text-(--color-brass)" /></span><span className="text-eyebrow text-white/70">0{index + 1}</span></div>
        <div><div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-white/65"><span className="inline-flex items-center gap-1"><Clock3 className="size-3.5 text-(--color-brass)" />{formatDuration(service.durationMinutes)}</span><span className="size-1 rounded-full bg-white/35" /><span>{formatVnd(service.priceCents)}</span></div><h3 className="font-display text-3xl font-semibold tracking-[-0.045em] md:text-4xl">{service.name}</h3><p className="mt-2 max-w-sm text-sm leading-6 text-white/70">{service.description}</p><Link to={`/book?service=${service.id}`} className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.13em] text-(--color-brass-soft) hover:text-(--color-ivory)">Chọn dịch vụ <ArrowRight className="size-4" /></Link></div>
      </div>
    </article>
  )
}

export const ServiceMasonry = ({ services, limit }: { services: Service[]; limit?: number }): React.ReactNode => {
  const items = limit ? services.slice(0, limit) : services
  return <div className="columns-1 gap-4 md:columns-2 lg:columns-3">{items.map((service, index) => <div key={service.id} className="mb-4 break-inside-avoid"><ServiceCard service={service} index={index} /></div>)}</div>
}

export const StylistCard = ({ stylist, compact = false }: { stylist: Stylist; compact?: boolean }): React.ReactNode => {
  const imagePosition = stylist.avatarUrl === assets.stylistKhoaImage ? 'lg:translate-y-2 lg:scale-105' : stylist.avatarUrl === assets.stylistBaoImage ? 'lg:object-[left_top]' : 'lg:object-top'
  return (
    <article className={`group relative shrink-0 overflow-hidden rounded-(--radius-card) bg-(--color-ink) ${compact ? 'w-64' : 'w-[78vw] max-w-[21rem] sm:w-80 lg:w-[calc((100%-2rem)/3)] lg:max-w-none'}`}>
      <div className={`${compact ? 'h-72' : 'h-[26rem]'} relative`}><img src={stylist.avatarUrl ?? assets.stylistMinhImage} alt={stylistAlt(stylist)} loading="lazy" className={`size-full object-cover grayscale-[0.2] transition duration-700 group-hover:scale-105 group-hover:grayscale-0 ${imagePosition}`} /><div className="absolute inset-0 bg-gradient-to-t from-(--color-ink) via-transparent to-transparent" /></div>
      <div className="absolute inset-x-0 bottom-0 p-5 text-(--color-ivory)"><div className="flex items-center justify-between gap-3"><div><h3 className="font-display text-2xl font-semibold tracking-[-0.04em]">{stylist.fullName}</h3><p className="mt-1 text-xs text-white/60">Master barber / {stylist.bio.split(' ').slice(0, 5).join(' ')}...</p></div><span className="inline-flex items-center gap-1 text-sm font-semibold text-(--color-brass-soft)"><Star className="size-3.5 fill-current" />{stylist.rating.toFixed(1)}</span></div><Link to={`/book?stylist=${stylist.id}`} className="mt-4 flex items-center justify-between border-t border-white/15 pt-4 text-xs font-bold uppercase tracking-[0.13em] text-(--color-brass-soft)">Đặt với {stylist.fullName.split(' ').slice(-1)[0]}<ArrowRight className="size-4" /></Link></div>
    </article>
  )
}

export const StylistRail = ({ stylists, limit }: { stylists: Stylist[]; limit?: number }): React.ReactNode => {
  const items = limit ? stylists.slice(0, limit) : stylists
  return <div className="scrollbar-hidden flex gap-4 overflow-x-auto pb-3 lg:justify-between">{items.map((stylist) => <StylistCard key={stylist.id} stylist={stylist} />)}</div>
}

export const TrustStrip = (): React.ReactNode => {
  return <div className="grid border-y border-(--color-line) md:grid-cols-3"><div className="flex items-center gap-4 border-b border-(--color-line) px-5 py-5 md:border-b-0 md:border-r"><span className="grid size-9 place-items-center rounded-full bg-(--color-ink) text-(--color-brass)"><Scissors className="size-4" /></span><div><p className="text-sm font-bold">Tư vấn đúng form</p><p className="mt-1 text-xs text-(--color-muted)">Mỗi đường cắt đều có lý do.</p></div></div><div className="flex items-center gap-4 border-b border-(--color-line) px-5 py-5 md:border-b-0 md:border-r"><span className="grid size-9 place-items-center rounded-full bg-(--color-brass)/20 text-(--color-warning)"><Clock3 className="size-4" /></span><div><p className="text-sm font-bold">Đúng giờ, không chờ</p><p className="mt-1 text-xs text-(--color-muted)">Chọn slot phù hợp lịch trình.</p></div></div><div className="flex items-center gap-4 px-5 py-5"><span className="grid size-9 place-items-center rounded-full bg-(--color-ink) text-(--color-ivory)"><UserRound className="size-4" /></span><div><p className="text-sm font-bold">Thợ cắt có gu</p><p className="mt-1 text-xs text-(--color-muted)">Được chọn bởi cộng đồng.</p></div></div></div>
}

export const PublicSectionIntro = ({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }): React.ReactNode => <SectionHeader eyebrow={eyebrow} title={title} description={description} action={action} />

export const BookingCta = (): React.ReactNode => <Link to="/book"><Button variant="brass">Đặt lịch ngay <ArrowRight className="size-4" /></Button></Link>
