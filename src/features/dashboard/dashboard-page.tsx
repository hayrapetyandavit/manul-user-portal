import { paths } from '@/app/router/paths'
import { useBookings } from '@/features/bookings'
import { BookingCard } from '@/features/bookings/booking-card'
import { useAuth } from '@/features/auth/use-auth'
import { PetCard } from '@/features/pets'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { fullName } from '@/shared/lib/format'
import { ButtonLink, EmptyState, ErrorState, Heading, Section, Skeleton, StatCard, Text } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import styles from './dashboard.module.css'

export function DashboardPage() {
  const { user } = useAuth()
  const bookingsQuery = useBookings()
  useDocumentTitle('Home')

  const now = new Date()
  const bookings = bookingsQuery.data ?? []
  const upcoming = bookings
    .filter((booking) => (booking.status === 'PENDING' || booking.status === 'ACCEPTED') && new Date(booking.endTime) >= now)
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
  const pendingForMe = bookings.filter(
    (booking) => booking.sitterProfile?.userId === user?.id && booking.status === 'PENDING',
  ).length
  const hour = now.getHours()
  const hello = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const pets = user?.pets ?? []

  return (
    <div className={layout.stack}>
      <div className={styles.hero}>
        <Text size="sm" tone="primary" weight="semibold">
          {hello}
        </Text>
        <Heading level={1}>{fullName(user, 'there')}</Heading>
        <Text tone="secondary">Here’s what needs you, and the next visits on the calendar.</Text>
      </div>
      <div className={styles.stats}>
        <StatCard label="Upcoming" value={String(upcoming.length)} hint="Pending or accepted" />
        <StatCard label="Waiting on you" value={String(pendingForMe)} hint="Sitter requests to answer" />
        <StatCard label="Pets" value={String(pets.length)} hint={user?.sitterProfile ? 'You also sit' : 'Owner profile'} />
      </div>
      <div className={layout.row}>
        <ButtonLink to={paths.sitters}>Find a sitter</ButtonLink>
        <ButtonLink to={paths.petNew} variant="secondary">
          Add a pet
        </ButtonLink>
        {user?.sitterProfile ? (
          <ButtonLink to={paths.sitterServices} variant="ghost">
            Your services
          </ButtonLink>
        ) : (
          <ButtonLink to={paths.becomeSitter} variant="ghost">
            Become a sitter
          </ButtonLink>
        )}
      </div>
      <Section
        title="Upcoming"
        action={
          <ButtonLink to={paths.bookings} variant="ghost" size="sm">
            All bookings
          </ButtonLink>
        }
      >
        {bookingsQuery.isLoading ? (
          <Skeleton height="7rem" />
        ) : bookingsQuery.isError || !user ? (
          <ErrorState message="We couldn’t load bookings." onRetry={() => void bookingsQuery.refetch()} />
        ) : upcoming.length === 0 ? (
          <EmptyState title="No upcoming bookings" description="When you request a sitter, it shows up here." />
        ) : (
          <div className={styles.list}>
            {upcoming.slice(0, 3).map((booking) => (
              <BookingCard key={booking.id} booking={booking} viewerId={user.id} />
            ))}
          </div>
        )}
      </Section>
      <Section
        title="Your pets"
        action={
          <ButtonLink to={paths.pets} variant="ghost" size="sm">
            Manage pets
          </ButtonLink>
        }
      >
        {pets.length === 0 ? (
          <EmptyState
            title="Add your first pet"
            description="You’ll need a pet profile before booking a sitter."
            action={<ButtonLink to={paths.petNew}>Add pet</ButtonLink>}
          />
        ) : (
          <div className={layout.grid}>
            {pets.slice(0, 3).map((pet) => (
              <PetCard key={pet.id} pet={pet} />
            ))}
          </div>
        )}
      </Section>
    </div>
  )
}
