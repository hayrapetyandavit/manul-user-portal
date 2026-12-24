import { createContext } from 'react'
import type { UserMe } from '@/shared/types/api'

export type AuthContextValue = {
  token: string | null
  user: UserMe | null
  isLoading: boolean
  isAuthenticated: boolean
  error: Error | null
  signIn: (token: string) => void
  signOut: () => void
  retry: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
