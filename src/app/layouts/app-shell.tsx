import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  CalendarDays,
  Clock,
  House,
  PawPrint,
  Search,
  UserRound,
  Briefcase,
  Sparkles,
  Tags,
} from 'lucide-react'
import { paths } from '@/app/router/paths'
import { useAuth } from '@/features/auth/use-auth'
import { fullName, initials } from '@/shared/lib/format'
import { Avatar, ButtonLink, DropdownMenu, Text } from '@/shared/ui'
import styles from './app-shell.module.css'

const primaryNav = [
  { to: paths.home, label: 'Home', icon: House, end: true },
  { to: paths.sitters, label: 'Sitters', icon: Search, end: false },
  { to: paths.bookings, label: 'Bookings', icon: CalendarDays, end: false },
  { to: paths.pets, label: 'Pets', icon: PawPrint, end: false },
]

export function AppShell() {
  const navigate = useNavigate()
  const { user, signOut } = useAuth()
  const isSitter = Boolean(user?.sitterProfile)
  const isAdmin = user?.role === 'ADMIN'
  const name = fullName(user, 'Your account')

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <NavLink to={paths.home} className={styles.brand}>
          <span className={styles.mark}>
            <PawPrint size={16} aria-hidden="true" />
          </span>
          Manul
        </NavLink>
        <nav className={styles.nav} aria-label="Primary">
          {primaryNav.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={styles.link}>
              <item.icon size={18} aria-hidden="true" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        {isSitter ? (
          <div>
            <p className={styles.groupLabel}>Sitter workspace</p>
            <div className={styles.group}>
              <NavLink to={paths.sitterProfile} className={styles.link}>
                <UserRound size={18} aria-hidden="true" />
                Profile
              </NavLink>
              <NavLink to={paths.sitterServices} className={styles.link}>
                <Briefcase size={18} aria-hidden="true" />
                Services
              </NavLink>
              <NavLink to={paths.sitterAvailability} className={styles.link}>
                <Clock size={18} aria-hidden="true" />
                Availability
              </NavLink>
            </div>
          </div>
        ) : (
          <div className={styles.cta}>
            <Text size="sm" weight="semibold">
              Sit for other pets
            </Text>
            <Text size="sm" tone="secondary">
              Offer walks, visits, daycare, or overnight stays.
            </Text>
            <ButtonLink to={paths.becomeSitter} variant="accent" size="sm" icon={<Sparkles size={16} />}>
              Become a sitter
            </ButtonLink>
          </div>
        )}
        {isAdmin ? (
          <div>
            <p className={styles.groupLabel}>Administration</p>
            <div className={styles.group}>
              <NavLink to={paths.adminServiceTypes} className={styles.link}>
                <Tags size={18} aria-hidden="true" />
                Service types
              </NavLink>
            </div>
          </div>
        ) : null}
      </aside>
      <div className={styles.main}>
        <header className={styles.topbar}>
          <NavLink to={paths.home} className={styles.mobileBrand}>
            <span className={styles.mark}>
              <PawPrint size={16} aria-hidden="true" />
            </span>
            Manul
          </NavLink>
          <DropdownMenu
            label={name}
            trigger={
              <button type="button" className={styles.account} aria-label={`Account menu for ${name}`}>
                <Avatar src={user?.picture} alt="" fallback={initials(user)} size="sm" />
                <span className={styles.accountName}>{name}</span>
              </button>
            }
            items={[
              { id: 'account', label: 'Account', onSelect: () => navigate(paths.account) },
              ...(isSitter
                ? [
                    { id: 'profile', label: 'Sitter profile', onSelect: () => navigate(paths.sitterProfile) },
                    { id: 'services', label: 'Services', onSelect: () => navigate(paths.sitterServices) },
                    { id: 'availability', label: 'Availability', onSelect: () => navigate(paths.sitterAvailability) },
                  ]
                : [{ id: 'sitter', label: 'Become a sitter', onSelect: () => navigate(paths.becomeSitter) }]),
              ...(isAdmin
                ? [{ id: 'service-types', label: 'Service types', onSelect: () => navigate(paths.adminServiceTypes) }]
                : []),
              { id: 'signout', label: 'Sign out', tone: 'danger' as const, onSelect: signOut },
            ]}
          />
        </header>
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
      <nav className={styles.bottomNav} aria-label="Mobile">
        {primaryNav.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className={styles.bottomLink}>
            <item.icon size={18} aria-hidden="true" />
            {item.label}
          </NavLink>
        ))}
        <NavLink to={paths.account} className={styles.bottomLink}>
          <UserRound size={18} aria-hidden="true" />
          Account
        </NavLink>
      </nav>
    </div>
  )
}
