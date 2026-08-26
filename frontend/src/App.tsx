import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AuthProvider, useAuth } from './context/AuthContext'
import HomePage from './pages/HomePage'
import ServicesPage from './pages/ServicesPage'
import StylistsPage from './pages/StylistsPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import BookingPage from './pages/BookingPage'
import CustomerAccountPage from './pages/CustomerAccountPage'
import StylistDashboardPage from './pages/StylistDashboardPage'
import AdminDashboardPage from './pages/AdminDashboardPage'
import type { ReactNode } from 'react'
import type { UserRole } from './types/domain'

const ProtectedRoute = ({ children, roles }: { children: ReactNode; roles?: UserRole[] }): ReactNode => {
  const { user, isLoading } = useAuth()
  if (isLoading) return <div className="grid min-h-screen place-items-center bg-(--color-canvas) text-sm text-(--color-muted)">Đang khôi phục phiên đăng nhập...</div>
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to={user.role === 'admin' ? '/admin' : user.role === 'stylist' ? '/stylist' : '/account'} replace />
  return children
}

const AppRoutes = (): ReactNode => {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/services" element={<ServicesPage />} />
      <Route path="/stylists" element={<StylistsPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/book" element={<BookingPage />} />
      <Route path="/account" element={<ProtectedRoute roles={['customer']}><CustomerAccountPage /></ProtectedRoute>} />
      <Route path="/stylist" element={<ProtectedRoute roles={['stylist']}><StylistDashboardPage /></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboardPage /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function App() {
  return <BrowserRouter><AuthProvider><Toaster position="top-right" richColors closeButton toastOptions={{ className: 'font-sans' }} /><AppRoutes /></AuthProvider></BrowserRouter>
}

export default App
