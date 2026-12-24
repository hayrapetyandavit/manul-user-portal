import { useCallback, useMemo, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useSyncExternalStore } from 'react'
import { api } from '@/shared/api/http'
import { queryKeys } from '@/shared/api/query-keys'
import { clearAccessToken, getAccessToken, setAccessToken, subscribeAuth } from '@/shared/auth/auth-storage'
import type { UserMe } from '@/shared/types/api'
import { AuthContext, type AuthContextValue } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const token = useSyncExternalStore(subscribeAuth, getAccessToken, () => null)
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: queryKeys.me,
    queryFn: () => api.get<UserMe | null>('/users/me', { skipAuthRedirect: true }),
    enabled: Boolean(token),
    retry: false,
  })

  const signIn = useCallback((nextToken: string) => {
    setAccessToken(nextToken)
  }, [])

  const signOut = useCallback(() => {
    clearAccessToken()
    queryClient.clear()
    window.location.assign('/login')
  }, [queryClient])

  const retry = useCallback(() => {
    void query.refetch()
  }, [query])

  const value = useMemo<AuthContextValue>(() => {
    const missing = query.isSuccess && !query.data
    return {
      token,
      user: query.data ?? null,
      isLoading: Boolean(token) && query.isPending,
      isAuthenticated: Boolean(token && query.data),
      error: missing ? new Error('We couldn’t find your account.') : ((query.error as Error | null) ?? null),
      signIn,
      signOut,
      retry,
    }
  }, [query.data, query.error, query.isPending, query.isSuccess, retry, signIn, signOut, token])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
