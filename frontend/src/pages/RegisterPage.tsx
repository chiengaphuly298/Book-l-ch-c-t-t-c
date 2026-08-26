import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'
import { AuthFrame } from '../components/auth/AuthFrame'
import { Button, FieldError } from '../components/ui/Primitives'
import { ApiError } from '../lib/api'
import { useAuth } from '../context/AuthContext'

const schema = z.object({ fullName: z.string().trim().min(2, 'Họ tên tối thiểu 2 ký tự.'), email: z.string().email('Email chưa đúng định dạng.'), phone: z.string().regex(/^[0-9+\s-]{9,24}$/, 'Số điện thoại chưa hợp lệ.'), password: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự.'), confirmPassword: z.string() }).refine((values) => values.password === values.confirmPassword, { path: ['confirmPassword'], message: 'Mật khẩu nhập lại chưa khớp.' })
type FormValues = z.infer<typeof schema>

function RegisterPage() {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [rootError, setRootError] = useState('')
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({ resolver: zodResolver(schema), mode: 'onBlur' })
  const onSubmit = async (values: FormValues): Promise<void> => {
    setRootError('')
    try { await registerUser({ fullName: values.fullName, email: values.email, phone: values.phone, password: values.password }); toast.success('Tạo tài khoản thành công.'); navigate('/account', { replace: true }) }
    catch (error) { const message = error instanceof ApiError ? error.message : error instanceof Error ? error.message : 'Không thể tạo tài khoản.'; setRootError(message); toast.error(message) }
  }
  return <AuthFrame eyebrow="Create your ritual" title="Bắt đầu từ hôm nay."><p className="mt-4 text-sm leading-6 text-(--color-muted)">Tạo tài khoản để lưu lịch sử, quản lý lịch hẹn và nhận trải nghiệm liền mạch hơn ở ATELIER.</p>{rootError ? <div role="alert" className="mt-6 rounded-lg border border-(--color-danger)/20 bg-(--color-danger)/8 px-4 py-3 text-sm text-(--color-danger)">{rootError}</div> : null}<form className="mt-8 space-y-4" onSubmit={(event) => void handleSubmit(onSubmit)(event)} noValidate><div><label htmlFor="fullName" className="mb-2 block text-xs font-bold uppercase tracking-[0.12em]">Họ và tên</label><input id="fullName" autoComplete="name" {...register('fullName')} aria-invalid={Boolean(errors.fullName)} className="h-12 w-full rounded-lg border border-(--color-line) bg-white/60 px-4 text-sm outline-none focus:border-(--color-brass)" placeholder="Nguyễn Minh Anh" /><FieldError message={errors.fullName?.message} /></div><div className="grid gap-4 sm:grid-cols-2"><div><label htmlFor="register-email" className="mb-2 block text-xs font-bold uppercase tracking-[0.12em]">Email</label><input id="register-email" type="email" autoComplete="email" {...register('email')} aria-invalid={Boolean(errors.email)} className="h-12 w-full rounded-lg border border-(--color-line) bg-white/60 px-4 text-sm outline-none focus:border-(--color-brass)" placeholder="you@example.com" /><FieldError message={errors.email?.message} /></div><div><label htmlFor="phone" className="mb-2 block text-xs font-bold uppercase tracking-[0.12em]">Số điện thoại</label><input id="phone" type="tel" autoComplete="tel" {...register('phone')} aria-invalid={Boolean(errors.phone)} className="h-12 w-full rounded-lg border border-(--color-line) bg-white/60 px-4 text-sm outline-none focus:border-(--color-brass)" placeholder="0909 123 456" /><FieldError message={errors.phone?.message} /></div></div><div><label htmlFor="register-password" className="mb-2 block text-xs font-bold uppercase tracking-[0.12em]">Mật khẩu</label><div className="relative"><input id="register-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" {...register('password')} aria-invalid={Boolean(errors.password)} className="h-12 w-full rounded-lg border border-(--color-line) bg-white/60 px-4 pr-12 text-sm outline-none focus:border-(--color-brass)" placeholder="Tối thiểu 8 ký tự" /><button type="button" aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} onClick={() => setShowPassword((value) => !value)} className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-(--color-muted) hover:bg-black/5">{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></div><FieldError message={errors.password?.message} /></div><div><label htmlFor="confirmPassword" className="mb-2 block text-xs font-bold uppercase tracking-[0.12em]">Nhập lại mật khẩu</label><input id="confirmPassword" type={showPassword ? 'text' : 'password'} autoComplete="new-password" {...register('confirmPassword')} aria-invalid={Boolean(errors.confirmPassword)} className="h-12 w-full rounded-lg border border-(--color-line) bg-white/60 px-4 text-sm outline-none focus:border-(--color-brass)" placeholder="Nhập lại mật khẩu" /><FieldError message={errors.confirmPassword?.message} /></div><Button type="submit" loading={isSubmitting} className="mt-3 w-full">Tạo tài khoản <ArrowRight className="size-4" /></Button></form><div className="mt-7 border-t border-(--color-line) pt-5 text-center text-sm text-(--color-muted)">Đã có tài khoản? <Link to="/login" className="font-semibold text-(--color-ink) underline decoration-(--color-brass) underline-offset-4">Đăng nhập</Link></div></AuthFrame>
}
export default RegisterPage
