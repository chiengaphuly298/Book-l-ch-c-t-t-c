import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { AuthFrame } from '../components/auth/AuthFrame'
import { Button, FieldError } from '../components/ui/Primitives'
import { ApiError } from '../lib/api'
import { useAuth } from '../context/AuthContext'

const schema = z.object({ email: z.string().email('Email chưa đúng định dạng.'), password: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự.') })
type FormValues = z.infer<typeof schema>

const destination = (role: string): string => role === 'admin' ? '/admin' : role === 'stylist' ? '/stylist' : '/account'

function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  const [rootError, setRootError] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({ resolver: zodResolver(schema), mode: 'onBlur' })
  const from = (location.state as { from?: string } | null)?.from ?? '/account'

  const onSubmit = async (values: FormValues): Promise<void> => {
    setRootError('')
    try { const user = await login(values.email, values.password); toast.success('Đăng nhập thành công.'); navigate(from === '/account' ? destination(user.role) : from, { replace: true }) }
    catch (error) { const message = error instanceof ApiError ? error.message : 'Email hoặc mật khẩu không đúng.'; setRootError(message); toast.error(message) }
  }

  return <AuthFrame eyebrow="Welcome back" title="Chào mừng trở lại."><p className="mt-4 text-sm leading-6 text-(--color-muted)">Đăng nhập để xem lịch hẹn, đặt một ritual mới hoặc tiếp tục quản lý không gian của bạn.</p>{rootError ? <div role="alert" className="mt-6 rounded-lg border border-(--color-danger)/20 bg-(--color-danger)/8 px-4 py-3 text-sm text-(--color-danger)">{rootError}</div> : null}<form className="mt-8 space-y-5" onSubmit={(event) => void handleSubmit(onSubmit)(event)} noValidate><div><label htmlFor="email" className="mb-2 block text-xs font-bold uppercase tracking-[0.12em]">Email</label><input id="email" type="email" autoComplete="email" {...register('email')} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} placeholder="you@example.com" className="h-12 w-full rounded-lg border border-(--color-line) bg-white/60 px-4 text-sm outline-none placeholder:text-(--color-muted)/60 focus:border-(--color-brass)" /><FieldError id="email-error" message={errors.email?.message} /></div><div><label htmlFor="password" className="mb-2 block text-xs font-bold uppercase tracking-[0.12em]">Mật khẩu</label><div className="relative"><input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" {...register('password')} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? 'password-error' : undefined} placeholder="Tối thiểu 8 ký tự" className="h-12 w-full rounded-lg border border-(--color-line) bg-white/60 px-4 pr-12 text-sm outline-none placeholder:text-(--color-muted)/60 focus:border-(--color-brass)" /><button type="button" aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} onClick={() => setShowPassword((value) => !value)} className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-(--color-muted) hover:bg-black/5">{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></div><FieldError id="password-error" message={errors.password?.message} /></div><Button type="submit" loading={isSubmitting} className="mt-3 w-full">Đăng nhập <ArrowRight className="size-4" /></Button></form><div className="mt-7 border-t border-(--color-line) pt-5 text-center text-sm text-(--color-muted)">Chưa có tài khoản? <Link to="/register" className="font-semibold text-(--color-ink) underline decoration-(--color-brass) underline-offset-4">Đăng ký ngay</Link></div><p className="mt-7 text-center text-[0.68rem] leading-5 text-(--color-muted)">Demo: customer@atelier.local / Customer123!</p></AuthFrame>
}
export default LoginPage
