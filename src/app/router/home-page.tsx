import { useAuth } from '@/features/auth/use-auth'
import { DashboardPage, PublicHomePage } from './lazy-pages'

/** One address, two homes: what Manul is for visitors, and what's next for owners. */
export function HomePage() {
  const { user } = useAuth()
  return user ? <DashboardPage /> : <PublicHomePage />
}
