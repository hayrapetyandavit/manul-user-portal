import { useState, type ReactNode } from 'react'
import { Link, Outlet, ScrollRestoration, useLocation, useNavigate } from 'react-router-dom'
import { Briefcase, CalendarDays, House, PawPrint, Search, UserRound } from 'lucide-react'
import { paths } from '@/app/router/paths'
import { useAuth } from '@/features/auth/use-auth'
import { useSittingRequests } from '@/features/bookings'
import { fullName, initials } from '@/shared/lib/format'
import type { UserMe } from '@/shared/types/api'
import { Avatar, ButtonLink, DropdownMenu, Manul } from '@/shared/ui'
import styles from './app-shell.module.css'

const ownerNav = [
  { to: paths.home, label: 'Home', short: 'Home', icon: House, also: null },
  { to: paths.sitters, label: 'Find a sitter', short: 'Search', icon: Search, also: null },
  { to: paths.bookings, label: 'Bookings', short: 'Bookings', icon: CalendarDays, also: null },
  { to: paths.pets, label: 'Pets', short: 'Pets', icon: PawPrint, also: null },
]

const sitterNav = [
  { to: paths.sitterToday, label: 'Today', short: 'Today', icon: House, also: null },
  { to: paths.sitterCalendar, label: 'Calendar', short: 'Calendar', icon: CalendarDays, also: paths.sitterAvailability },
  { to: paths.sitterServices, label: 'Services', short: 'Services', icon: Briefcase, also: null },
  { to: paths.sitterProfile, label: 'Profile', short: 'Profile', icon: UserRound, also: null },
]

type NavItem = (typeof ownerNav | typeof sitterNav)[number]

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

/** Pages that open with the top bar on a phone. The others open with their title or a back link. */
const phoneTopbarPages: string[] = [
  paths.home,
  paths.bookings,
  paths.pets,
  paths.becomeSitter,
  ...sitterNav.map((item) => item.to),
]

export function AppShell() {
  const { user } = useAuth()
  return user ? <MemberShell user={user} /> : <VisitorShell />
}

function Brand() {
  return (
    <Link to={paths.home} className={styles.brand}>
      <Manul width={36} />
      Manul
    </Link>
  )
}

function VisitorShell() {
  const { pathname } = useLocation()
  const onSitter = pathname.startsWith(`${paths.sitters}/`)
  return (
    <Frame
      phoneTopbar={!onSitter}
      flow={onSitter}
      topbar={
        <>
          <Brand />
          <nav className={styles.nav} aria-label="Main">
            <Link to={paths.sitters} className={styles.link} aria-current={isWithin(pathname, paths.sitters) ? 'page' : undefined}>
              Find a sitter
            </Link>
            <Link to={`${paths.home}#how`} className={styles.link}>
              How it works
            </Link>
          </nav>
          <Link to={paths.loginThen(paths.becomeSitter)} className={styles.side}>
            Become a sitter
          </Link>
          <ButtonLink to={onSitter ? paths.loginThen(pathname) : paths.login} size="sm">
            Sign in
          </ButtonLink>
        </>
      }
    />
  )
}

function MemberShell({ user }: { user: UserMe }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { signOut } = useAuth()
  const requests = useSittingRequests()
  const isSitter = Boolean(user.sitterProfile)
  const name = fullName(user, 'Your account')

  const [lastSide, setLastSide] = useState<Side>('owner')
  const side = isSitter ? (sideOf(pathname) ?? lastSide) : 'owner'
  if (side !== lastSide) setLastSide(side)

  const nav: NavItem[] = side === 'sitter' ? sitterNav : ownerNav
  // The booking flow has its own bar at the bottom of the screen.
  const inBookingFlow = pathname.startsWith(`${paths.sitters}/`)
  const isActive = (item: NavItem) => isWithin(pathname, item.to) || (item.also != null && isWithin(pathname, item.also))

  return (
    <Frame
      phoneTopbar={phoneTopbarPages.includes(pathname)}
      overPhoto={pathname === paths.home}
      flow={inBookingFlow}
      topbar={
        <>
          <Brand />
          <nav className={styles.nav} aria-label="Main">
            {nav.map((item) => (
              <Link key={item.to} to={item.to} className={styles.link} aria-current={isActive(item) ? 'page' : undefined}>
                {item.label}
              </Link>
            ))}
          </nav>
          {side === 'sitter' ? (
            <Link to={paths.home} className={styles.side}>
              Switch to your pets
            </Link>
          ) : (
            <Link to={isSitter ? paths.sitterToday : paths.becomeSitter} className={styles.side}>
              {isSitter ? 'Switch to sitting' : 'Become a sitter'}
              {requests.length > 0 ? (
                <span className={styles.count}>
                  {requests.length}
                  <span className="visually-hidden"> to answer</span>
                </span>
              ) : null}
            </Link>
          )}
          <DropdownMenu
            label={name}
            trigger={
              <button type="button" className={styles.account} aria-label={`Account menu for ${name}`}>
                <Avatar src={user.picture} alt="" fallback={initials(user)} size="sm" />
              </button>
            }
            items={[
              { id: 'account', label: 'Account', onSelect: () => navigate(paths.account) },
              ...(user.role === 'ADMIN'
                ? [{ id: 'service-types', label: 'Service types', onSelect: () => navigate(paths.adminServiceTypes) }]
                : []),
              { id: 'signout', label: 'Sign out', tone: 'danger' as const, onSelect: signOut },
            ]}
          />
        </>
      }
      bottom={
        inBookingFlow ? null : (
          <nav className={styles.bottomNav} aria-label="Main">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={styles.bottomLink}
                aria-current={isActive(item) ? 'page' : undefined}
              >
                <item.icon size={24} strokeWidth={1.8} aria-hidden="true" />
                {item.short}
              </Link>
            ))}
          </nav>
        )
      }
    />
  )
}

type FrameProps = {
  topbar: ReactNode
  phoneTopbar: boolean
  /** On a phone, the top bar lies on the photo the page opens with. */
  overPhoto?: boolean
  flow: boolean
  bottom?: ReactNode
}

function Frame({ topbar, phoneTopbar, overPhoto = false, flow, bottom = null }: FrameProps) {
  return (
    <div className={styles.shell}>
      <a href="#content" className={styles.skip}>
        Skip to content
      </a>
      <header className={styles.topbar} data-phone={phoneTopbar ? 'shown' : 'hidden'} data-over={overPhoto || undefined}>
        <div className={styles.topbarInner}>{topbar}</div>
      </header>
      <main
        id="content"
        tabIndex={-1}
        className={styles.content}
        data-flow={flow || undefined}
        data-nav={bottom ? 'bottom' : undefined}
      >
        <Outlet />
      </main>
      {bottom}
      <ScrollRestoration />
    </div>
  )
}
