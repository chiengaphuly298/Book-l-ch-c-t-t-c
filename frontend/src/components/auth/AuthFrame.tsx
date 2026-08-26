import { ArrowLeft, Scissors } from 'lucide-react'
import type { PropsWithChildren, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { assets, assetAlt } from '../../data/assets'

export const AuthFrame = ({ title, eyebrow, children }: PropsWithChildren<{ title: string; eyebrow: string }>): ReactNode => {
  return (
    <main className="relative min-h-screen overflow-hidden bg-(--color-ink)">
      <div className="absolute inset-0 opacity-35"><img src={assets.bookingBackdropUrl} alt={assetAlt.backdrop} className="size-full object-cover" /></div>
      <div className="absolute inset-0 bg-gradient-to-br from-(--color-ink) via-(--color-ink)/85 to-(--color-ink)/45" />
      <div className="relative mx-auto flex min-h-screen max-w-[1400px] flex-col px-5 py-6 lg:px-10 lg:py-8">
        <div className="flex items-center justify-between"><Link to="/" className="flex items-center gap-3 text-(--color-ivory)"><span className="grid size-9 place-items-center rounded-full border border-(--color-brass)/50 text-(--color-brass)"><Scissors className="size-4" /></span><span><span className="block font-display text-xl font-semibold leading-none">ATELIER</span><span className="mt-1 block text-[0.56rem] font-bold uppercase tracking-[0.2em] text-white/45">House of form</span></span></Link><Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold text-white/60 hover:text-(--color-brass-soft)"><ArrowLeft className="size-3.5" />Về trang chủ</Link></div>
        <div className="grid flex-1 place-items-center py-12"><div className="grid w-full max-w-5xl overflow-hidden rounded-[1.25rem] border border-white/15 bg-(--color-canvas) shadow-(--shadow-float) lg:grid-cols-[0.85fr_1.15fr]"><div className="hidden flex-col justify-between bg-(--color-ink) p-10 text-(--color-ivory) lg:flex"><div><p className="text-eyebrow text-(--color-brass-soft)">{eyebrow}</p><h2 className="mt-7 max-w-xs font-display text-5xl font-semibold leading-[1.2] tracking-[-0.05em]">Một ritual tốt bắt đầu từ một cuộc hẹn đúng.</h2></div><p className="max-w-xs text-sm leading-6 text-white/55">Không gian grooming được thiết kế cho những người coi trọng từng chi tiết nhỏ.</p></div><div className="p-6 sm:p-10"><p className="text-eyebrow">{eyebrow}</p><h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.05em] md:text-5xl">{title}</h1>{children}</div></div></div>
        <p className="text-center text-[0.64rem] uppercase tracking-[0.14em] text-white/35">ATELIER / Refined grooming experience</p>
      </div>
    </main>
  )
}
