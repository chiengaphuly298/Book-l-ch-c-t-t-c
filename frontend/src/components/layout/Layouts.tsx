import { ArrowUpRight, CalendarDays, ChevronDown, LogOut, Menu, Scissors, UserRound, X } from 'lucide-react'
import { useState, type PropsWithChildren, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Button, Eyebrow, IconButton } from '../ui/Primitives'
import type { UserRole } from '../../types/domain'

const publicItems = [
  { to: '/', label: 'Trang chủ', end: true },
  { to: '/services', label: 'Dịch vụ', end: false },
  { to: '/stylists', label: 'Đội ngũ', end: false },
]

const rolePath = (role: UserRole): string => {
  if (role === 'admin') return '/admin'
  if (role === 'stylist') return '/stylist'
  return '/account'
}

export const PublicNav = (): ReactNode => {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const location = useLocation()

  return (
    <header className="relative z-40 border-b border-(--color-line)/70 bg-(--color-canvas)/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between px-5 py-4 lg:px-10">
        <Link to="/" className="group flex items-center gap-3" onClick={() => setOpen(false)}>
          <span className="grid size-9 place-items-center rounded-full bg-(--color-ink) text-(--color-brass)"><Scissors aria-hidden="true" className="size-4" /></span>
          <span>
            <span className="block font-display text-xl font-semibold leading-none tracking-[-0.05em]">ATELIER</span>
            <span className="mt-1 block text-[0.58rem] font-bold uppercase tracking-[0.22em] text-(--color-muted)">House of form</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Điều hướng chính">
          {publicItems.map((item) => (
            <NavLink key={item.to} end={item.end} to={item.to} className={({ isActive }) => `relative py-2 text-sm font-semibold ${isActive ? 'text-(--color-ink)' : 'text-(--color-muted) hover:text-(--color-ink)'}`}>
              {item.label}
              {location.pathname === item.to || (item.to !== '/' && location.pathname.startsWith(item.to)) ? <span className="absolute -bottom-1 left-0 h-px w-full bg-(--color-brass)" /> : null}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <>
              <Link to={rolePath(user.role)} className="inline-flex items-center gap-2 rounded-full border border-(--color-line) px-3 py-2 text-sm font-semibold hover:border-(--color-brass)"><UserRound className="size-4 text-(--color-brass)" />{user.fullName.split(' ').slice(-1)[0]}<ChevronDown className="size-3.5 text-(--color-muted)" /></Link>
              <button type="button" onClick={logout} className="tap-target inline-flex items-center gap-2 rounded-full px-3 text-xs font-semibold text-(--color-muted) hover:text-(--color-danger)"><LogOut className="size-4" />Thoát</button>
            </>
          ) : <Link to="/login" className="text-sm font-semibold text-(--color-muted) hover:text-(--color-ink)">Đăng nhập</Link>}
          <Link to="/book"><Button variant="ink">Đặt lịch <ArrowUpRight aria-hidden="true" className="size-4" /></Button></Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <Link to="/book"><IconButton label="Đặt lịch" variant="brass"><CalendarDays className="size-4" /></IconButton></Link>
          <IconButton label={open ? 'Đóng menu' : 'Mở menu'} onClick={() => setOpen((value) => !value)} variant="outline">{open ? <X className="size-4" /> : <Menu className="size-4" />}</IconButton>
        </div>
      </div>

      {open ? (
        <div className="absolute inset-x-0 top-full border-b border-(--color-line) bg-(--color-canvas) p-5 shadow-(--shadow-lift) lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Điều hướng mobile">
            {publicItems.map((item) => <NavLink key={item.to} end={item.end} to={item.to} onClick={() => setOpen(false)} className={({ isActive }) => `rounded-lg px-3 py-3 text-sm font-semibold ${isActive ? 'bg-(--color-ink) text-(--color-ivory)' : 'text-(--color-muted)'}`}>{item.label}</NavLink>)}
          </nav>
          <div className="mt-4 border-t border-(--color-line) pt-4">
            {user ? <div className="flex items-center justify-between gap-3"><Link to={rolePath(user.role)} onClick={() => setOpen(false)} className="text-sm font-semibold">Mở không gian {user.role === 'customer' ? 'cá nhân' : user.role === 'stylist' ? 'thợ cắt' : 'quản trị'}</Link><button type="button" className="text-xs font-semibold text-(--color-danger)" onClick={logout}>Đăng xuất</button></div> : <Link to="/login" onClick={() => setOpen(false)} className="text-sm font-semibold">Đăng nhập</Link>}
          </div>
        </div>
      ) : null}
    </header>
  )
}

export const SiteFooter = (): ReactNode => {
  return (
    <footer className="bg-(--color-ink) px-5 py-12 text-(--color-ivory) lg:px-10 lg:py-16">
      <div className="mx-auto grid max-w-[1400px] gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="text-eyebrow text-(--color-brass-soft)">ATELIER / 01</p>
          <p className="mt-4 max-w-sm font-display text-3xl leading-tight tracking-[-0.04em]">Đúng form. Đúng lúc. Đúng gu của bạn.</p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-(--color-muted)">Khám phá</p>
          <div className="mt-4 flex flex-col gap-3 text-sm text-(--color-ivory)/75"><Link to="/services" className="hover:text-(--color-brass)">Dịch vụ</Link><Link to="/stylists" className="hover:text-(--color-brass)">Đội ngũ</Link><Link to="/book" className="hover:text-(--color-brass)">Đặt lịch</Link></div>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-(--color-muted)">Ghé thăm</p>
          <p className="mt-4 text-sm leading-6 text-(--color-ivory)/75">24 Lê Thánh Tôn<br />Quận 1, TP. Hồ Chí Minh<br />09:00 — 19:00 / Thứ 2 — Thứ 7</p>
        </div>
      </div>
      <div className="mx-auto mt-12 flex max-w-[1400px] flex-col gap-3 border-t border-white/15 pt-5 text-[0.68rem] uppercase tracking-[0.13em] text-(--color-muted) sm:flex-row sm:items-center sm:justify-between"><span>© 2026 ATELIER HOUSE OF FORM</span><span>Course project / Vietnamese booking app</span></div>
    </footer>
  )
}

export const PublicShell = ({ children }: PropsWithChildren): ReactNode => {
  return <div className="min-h-screen overflow-x-clip bg-(--color-canvas)"><PublicNav />{children}<SiteFooter /></div>
}

interface DashboardShellProps extends PropsWithChildren {
  title: string
  eyebrow: string
  active: string
  actions?: ReactNode
}

export const DashboardShell = ({ title, eyebrow, active, actions, children }: DashboardShellProps): ReactNode => {
  const { user, logout } = useAuth()
  const navItems = user?.role === 'admin'
    ? [{ key: 'overview', label: 'Tổng quan', to: '/admin' }, { key: 'services', label: 'Dịch vụ', to: '/admin?tab=services' }, { key: 'stylists', label: 'Thợ cắt', to: '/admin?tab=stylists' }, { key: 'bookings', label: 'Lịch hẹn', to: '/admin?tab=bookings' }]
    : [{ key: 'schedule', label: 'Lịch làm việc', to: '/stylist' }, { key: 'settings', label: 'Khung giờ', to: '/stylist?view=settings' }]

  return (
    <div className="min-h-screen overflow-x-clip bg-(--color-canvas)">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 flex-col justify-between bg-(--color-ink) p-6 text-(--color-ivory) lg:flex">
          <div>
            <Link to="/" className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-full border border-(--color-brass)/50 text-(--color-brass)"><Scissors className="size-4" /></span><span><span className="block font-display text-xl font-semibold leading-none">ATELIER</span><span className="mt-1 block text-[0.56rem] font-bold uppercase tracking-[0.2em] text-white/45">Workspace</span></span></Link>
            <div className="mt-16"><Eyebrow dark>{user?.role === 'admin' ? 'Admin studio' : 'Stylist studio'}</Eyebrow><nav className="mt-5 flex flex-col gap-1" aria-label="Điều hướng workspace">{navItems.map((item) => <NavLink key={item.key} to={item.to} end={item.key === 'overview' || item.key === 'schedule'} className={`group flex items-center justify-between rounded-lg px-3 py-3 text-sm font-semibold ${active === item.key ? 'bg-(--color-brass) text-(--color-ink)' : 'text-white/60 hover:bg-white/7 hover:text-(--color-ivory)'}`}>{item.label}<ArrowUpRight className={`size-4 ${active === item.key ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`} /></NavLink>)}</nav></div>
          </div>
          <div className="border-t border-white/12 pt-5"><div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-full bg-white/10 font-display text-sm text-(--color-brass)">{user?.fullName.charAt(0)}</span><div className="min-w-0"><p className="truncate text-sm font-semibold">{user?.fullName}</p><p className="mt-0.5 text-xs text-white/45">{user?.email}</p></div></div><button type="button" onClick={logout} className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-white/45 hover:text-(--color-brass)"><LogOut className="size-3.5" />Đăng xuất</button></div>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="border-b border-(--color-line)/70 bg-(--color-canvas)/90 px-5 py-4 backdrop-blur-xl lg:px-10"><div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4"><div className="flex items-center gap-3"><Link to="/" className="font-display text-lg font-semibold lg:hidden">ATELIER</Link><span className="hidden h-5 w-px bg-(--color-line) lg:block" /><div><p className="text-eyebrow">{eyebrow}</p><h1 className="mt-1 font-display text-xl font-semibold tracking-[-0.04em] md:text-2xl">{title}</h1></div></div><div className="flex items-center gap-2">{actions}<div className="hidden items-center gap-2 rounded-full border border-(--color-line) px-3 py-2 text-xs font-semibold sm:flex"><CalendarDays className="size-3.5 text-(--color-brass)" />{new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date())}</div></div></div></div>
          <div className="border-b border-(--color-line)/70 px-5 py-3 lg:hidden"><nav className="scrollbar-hidden flex gap-2 overflow-x-auto" aria-label="Điều hướng workspace mobile">{navItems.map((item) => <NavLink key={item.key} to={item.to} className={`shrink-0 rounded-full border px-3 py-2 text-xs font-semibold ${active === item.key ? 'border-(--color-ink) bg-(--color-ink) text-(--color-ivory)' : 'border-(--color-line) text-(--color-muted)'}`}>{item.label}</NavLink>)}</nav></div>
          <div className="mx-auto max-w-[1400px] px-5 py-8 lg:px-10 lg:py-12">{children}</div>
        </main>
      </div>
    </div>
  )
}
