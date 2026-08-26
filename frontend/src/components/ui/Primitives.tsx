import { LoaderCircle, X } from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { bookingStatusLabel, bookingStatusTone } from '../../lib/formatters'
import type { BookingStatus } from '../../types/domain'

export type ButtonVariant = 'brass' | 'ink' | 'outline' | 'ghost' | 'dark-outline'

const buttonVariants: Record<ButtonVariant, string> = {
  brass: 'bg-(--color-brass) text-(--color-ink) hover:bg-(--color-brass-soft)',
  ink: 'bg-(--color-ink) text-(--color-ivory) hover:bg-(--color-ink-soft)',
  outline: 'border border-(--color-line) bg-transparent text-(--color-ink) hover:border-(--color-brass) hover:bg-(--color-ivory)',
  ghost: 'bg-transparent text-(--color-muted) hover:bg-black/5 hover:text-(--color-ink)',
  'dark-outline': 'border border-white/25 bg-transparent text-(--color-ivory) hover:border-(--color-brass) hover:text-(--color-brass)',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  loading?: boolean
}

export const Button = ({ variant = 'ink', loading = false, className = '', children, disabled, ...props }: ButtonProps): ReactNode => {
  return (
    <button
      className={`tap-target inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold tracking-[-0.01em] outline-none ${buttonVariants[variant]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : null}
      {children}
    </button>
  )
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  variant?: ButtonVariant
}

export const IconButton = ({ label, variant = 'ghost', className = '', children, ...props }: IconButtonProps): ReactNode => {
  return (
    <button
      aria-label={label}
      className={`tap-target inline-flex items-center justify-center rounded-full outline-none ${buttonVariants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export const StatusBadge = ({ status }: { status: BookingStatus }): ReactNode => {
  const tone = bookingStatusTone[status]
  const toneClass = {
    brass: 'border-(--color-brass)/40 bg-(--color-brass)/12 text-(--color-warning)',
    ink: 'border-(--color-ink)/15 bg-(--color-ink)/7 text-(--color-ink)',
    success: 'border-(--color-success)/25 bg-(--color-success)/10 text-(--color-success)',
    danger: 'border-(--color-danger)/25 bg-(--color-danger)/10 text-(--color-danger)',
    muted: 'border-(--color-muted)/20 bg-(--color-muted)/10 text-(--color-muted)',
  }[tone]
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[0.66rem] font-bold uppercase tracking-[0.12em] ${toneClass}`}>{bookingStatusLabel[status]}</span>
}

export const Eyebrow = ({ children, dark = false }: { children: ReactNode; dark?: boolean }): ReactNode => {
  return <p className={`text-eyebrow ${dark ? 'text-(--color-brass-soft)' : ''}`}>{children}</p>
}

export const FieldError = ({ message, id }: { message?: string; id?: string }): ReactNode => {
  if (!message) return null
  return <p id={id} role="alert" className="mt-1.5 text-xs font-medium text-(--color-danger)">{message}</p>
}

export const EmptyState = ({ title, description, action }: { title: string; description: string; action?: ReactNode }): ReactNode => {
  return (
    <div className="hairline flex min-h-48 flex-col items-center justify-center rounded-(--radius-card) bg-white/45 px-6 py-10 text-center">
      <span className="mb-4 block size-2 rounded-full bg-(--color-brass)" />
      <h3 className="font-display text-xl font-semibold">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-6 text-(--color-muted)">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  )
}

export const PageLoader = ({ label = 'Đang tải dữ liệu...' }: { label?: string }): ReactNode => {
  return <div className="flex min-h-56 items-center justify-center gap-3 text-sm text-(--color-muted)"><LoaderCircle aria-hidden="true" className="size-4 animate-spin text-(--color-brass)" />{label}</div>
}

interface ConfirmDialogProps {
  open: boolean
  title: string
  description: string
  confirmLabel?: string
  destructive?: boolean
  loading?: boolean
  onCancel: () => void
  onConfirm: () => void
}

export const ConfirmDialog = ({ open, title, description, confirmLabel = 'Xác nhận', destructive = false, loading = false, onCancel, onConfirm }: ConfirmDialogProps): ReactNode => {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-(--color-ink)/65 px-4 py-6 backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel() }}>
      <div aria-modal="true" aria-labelledby="confirm-dialog-title" aria-describedby="confirm-dialog-description" className="w-full max-w-md rounded-(--radius-card) bg-(--color-canvas) p-6 shadow-(--shadow-float)">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="confirm-dialog-title" className="font-display text-2xl font-semibold">{title}</h2>
            <p id="confirm-dialog-description" className="mt-2 text-sm leading-6 text-(--color-muted)">{description}</p>
          </div>
          <IconButton label="Đóng" onClick={onCancel}><X className="size-4" /></IconButton>
        </div>
        <div className="mt-7 flex justify-end gap-2">
          <Button variant="outline" onClick={onCancel}>Để sau</Button>
          <Button variant={destructive ? 'ink' : 'brass'} loading={loading} onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  )
}

export const SectionHeader = ({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }): ReactNode => {
  return (
    <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
      <div className="max-w-2xl">
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <h2 className="mt-3 text-section-title">{title}</h2>
        {description ? <p className="mt-4 max-w-xl text-sm leading-7 text-(--color-muted) md:text-base">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}
