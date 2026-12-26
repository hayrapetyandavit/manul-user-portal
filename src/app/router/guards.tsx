import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import { useAuth } from '@/features/auth/use-auth'
import { ErrorState, Spinner } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'

/** Waits for the account when there is a session. Visitors go straight through. */
export function LoadAccount() {
  const { token, user, isLoading, error, retry } = useAuth()

  if (!token) return <Outlet />

  if (isLoading) {
    return (
      <div className={layout.screen}>
        <Spinner label="Loading your account" size="lg" />
      </div>
    )
  }

  if (error || !user) {
    return (
      <div className={layout.screen}>
        <ErrorState message={error?.message ?? 'We couldn’t load your account.'} onRetry={retry} />
      </div>
    )
  }

  return <Outlet />
}

export function RequireAuth() {
  const location = useLocation()
  const { user } = useAuth()
  if (!user) return <Navigate to={paths.loginThen(`${location.pathname}${location.search}`)} replace />
  return <Outlet />
}

export function RequireSitter() {
  const { user } = useAuth()
  if (!user?.sitterProfile) return <Navigate to={paths.becomeSitter} replace />
  return <Outlet />
}

/** Hides the page only. The API checks the role on every admin request. */
export function RequireAdmin() {
  const { user } = useAuth()
  if (user?.role !== 'ADMIN') return <Navigate to={paths.home} replace />
  return <Outlet />
}

export function RedirectIfAuthenticated() {
  const { isAuthenticated, isLoading, token } = useAuth()
  if (token && isLoading) {
    return (
      <div className={layout.screen}>
        <Spinner label="Loading your account" size="lg" />
      </div>
    )
  }
  if (isAuthenticated) return <Navigate to={paths.home} replace />
  return <Outlet />
}
