import { useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation, useNavigate } from 'react-router-dom'
import { Briefcase, CalendarDays, House, PawPrint, Search, UserRound } from 'lucide-react'
import { paths } from '@/app/router/paths'
import { useAuth } from '@/features/auth/use-auth'
import { useSittingRequests } from '@/features/bookings/use-sitting-requests'
import { fullName, initials } from '@/shared/lib/format'
import { Avatar, DropdownMenu, Manul } from '@/shared/ui'
import styles from './app-shell.module.css'

const ownerNav = [
  { to: paths.home, label: 'Home', icon: House, also: null },
  { to: paths.sitters, label: 'Search', icon: Search, also: null },
  { to: paths.bookings, label: 'Bookings', icon: CalendarDays, also: null },
  { to: paths.pets, label: 'Pets', icon: PawPrint, also: null },
]

const sitterNav = [
  { to: paths.sitterToday, label: 'Today', icon: House, also: null },
  { to: paths.sitterCalendar, label: 'Calendar', icon: CalendarDays, also: paths.sitterAvailability },
  { to: paths.sitterServices, label: 'Services', icon: Briefcase, also: null },
  { to: paths.sitterProfile, label: 'Profile', icon: UserRound, also: null },
]

type Side = 'owner' | 'sitter'

/** Account and admin pages belong to neither side, so they keep the one the user came from. */
function sideOf(pathname: string): Side | null {
  if (pathname === paths.sitterToday || pathname.startsWith(`${paths.sitterToday}/`)) return 'sitter'
  if (pathname === paths.account || pathname.startsWith('/admin/')) return null
  return 'owner'
}

function isWithin(pathname: string, to: string) {
  if (to === paths.home || to === paths.sitterToday) return pathname === to
  return pathname === to || pathname.startsWith(`${to}/`)
}

/** Pages that open with the side switch on a phone. The others open with their title or a back link. */
const phoneSwitchPages: string[] = [
  paths.home,
  paths.bookings,
  paths.pets,
  paths.becomeSitter,
  ...sitterNav.map((item) => item.to),
]

export function AppShell() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { user, signOut } = useAuth()
  const requests = useSittingRequests()
  const isSitter = Boolean(user?.sitterProfile)
  const isAdmin = user?.role === 'ADMIN'
  const name = fullName(user, 'Your account')

  const [lastSide, setLastSide] = useState<Side>('owner')
  const side = isSitter ? (sideOf(pathname) ?? lastSide) : 'owner'
  if (side !== lastSide) setLastSide(side)

  const nav = side === 'sitter' ? sitterNav : ownerNav
  const sittingActive = side === 'sitter' || pathname === paths.becomeSitter
  // The booking flow has its own bar at the bottom of the screen.
  const inBookingFlow = pathname.startsWith(`${paths.sitters}/`)

  const links = (linkClass: string, iconSize: number) =>
    nav.map((item) => {
      const active = isWithin(pathname, item.to) || (item.also != null && isWithin(pathname, item.also))
      return (
        <Link key={item.to} to={item.to} className={linkClass} aria-current={active ? 'page' : undefined}>
          <item.icon size={iconSize} aria-hidden="true" />
          {item.label}
        </Link>
      )
    })

  return (
    <div className={styles.shell}>
      <a href="#content" className={styles.skip}>
        Skip to content
      </a>
      <header className={styles.topbar} data-phone={phoneSwitchPages.includes(pathname) ? 'shown' : 'hidden'}>
        <div className={styles.topbarInner}>
          <NavLink to={paths.home} className={styles.brand}>
            <Manul width={44} />
            Manul
          </NavLink>
          <nav className={styles.nav} aria-label="Main">
            {links(styles.link, 18)}
          </nav>
          <nav className={styles.switch} aria-label="Pets or sitting">
            <Link to={paths.home} className={styles.side} aria-current={sittingActive ? undefined : 'true'}>
              My pets
            </Link>
            <Link
              to={isSitter ? paths.sitterToday : paths.becomeSitter}
              className={styles.side}
              aria-current={sittingActive ? 'true' : undefined}
            >
              Sitting
              {requests.length > 0 ? (
                <span className={styles.count}>
                  {requests.length}
                  <span className="visually-hidden"> to answer</span>
                </span>
              ) : null}
            </Link>
          </nav>
          <DropdownMenu
            label={name}
            trigger={
              <button type="button" className={styles.account} aria-label={`Account menu for ${name}`}>
                <Avatar src={user?.picture} alt="" fallback={initials(user)} size="sm" />
              </button>
            }
            items={[
              { id: 'account', label: 'Account', onSelect: () => navigate(paths.account) },
              ...(isAdmin
                ? [{ id: 'service-types', label: 'Service types', onSelect: () => navigate(paths.adminServiceTypes) }]
                : []),
              { id: 'signout', label: 'Sign out', tone: 'danger' as const, onSelect: signOut },
            ]}
          />
        </div>
      </header>
      <main id="content" tabIndex={-1} className={styles.content} data-flow={inBookingFlow || undefined}>
        <Outlet />
      </main>
      {inBookingFlow ? null : (
        <nav className={styles.bottomNav} aria-label="Main">
          {links(styles.bottomLink, 22)}
        </nav>
      )}
      <ScrollRestoration />
    </div>
  )
}
