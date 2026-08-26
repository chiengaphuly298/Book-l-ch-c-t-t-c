import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren, type ReactElement } from 'react'
import { authApi } from '../lib/api'
import type { User } from '../types/domain'

interface AuthContextValue {
  user: User | null
  token: string | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<User>
  register: (input: { fullName: string; email: string; phone: string; password: string }) => Promise<User>
  logout: () => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)
const TOKEN_KEY = 'atelier-token'
const USER_KEY = 'atelier-user'

export const AuthProvider = ({ children }: PropsWithChildren): ReactElement => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(USER_KEY)
    return saved ? JSON.parse(saved) as User : null
  })
  const [isLoading, setIsLoading] = useState(Boolean(token))

  const saveSession = useCallback((nextToken: string, nextUser: User): void => {
    localStorage.setItem(TOKEN_KEY, nextToken)
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser))
    setToken(nextToken)
    setUser(nextUser)
  }, [])

  const logout = useCallback((): void => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setToken(null)
    setUser(null)
  }, [])

  const refreshUser = useCallback(async (): Promise<void> => {
    if (!token) return
    try {
      const nextUser = await authApi.me(token)
      localStorage.setItem(USER_KEY, JSON.stringify(nextUser))
      setUser(nextUser)
    } catch {
      logout()
    } finally {
      setIsLoading(false)
    }
  }, [logout, token])

  useEffect(() => { void refreshUser() }, [refreshUser])

  const value = useMemo<AuthContextValue>(() => ({
    user,
    token,
    isLoading,
    login: async (email, password) => { const session = await authApi.login(email, password); saveSession(session.token, session.user); return session.user },
    register: async (input) => { const session = await authApi.register(input); saveSession(session.token, session.user); return session.user },
    logout,
    refreshUser,
  }), [isLoading, logout, refreshUser, saveSession, token, user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
