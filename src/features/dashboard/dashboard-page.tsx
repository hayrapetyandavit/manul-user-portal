import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import { useAuth } from '@/features/auth/use-auth'
import { useBookings, useSittingRequests } from '@/features/bookings'
import { byStart, isUpcoming } from '@/features/bookings/booking-lists'
import { BookingRow } from '@/features/bookings/booking-row'
import { ServiceIcon, useServiceTypes } from '@/features/service-types'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { dayLabel, firstName, fullName, initials, timeLabel } from '@/shared/lib/format'
import type { Booking } from '@/shared/types/api'
import { Avatar, ButtonLink, Card, ErrorState, Heading, Manul, Section, Skeleton, Text } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import styles from './dashboard.module.css'

const BOOK_AGAIN_LIMIT = 3

/** The latest finished visit with each sitter. */
function finishedBySitter(bookings: Booking[]) {
  const latest = new Map<number, Booking>()
  for (const booking of bookings.filter((item) => item.status === 'COMPLETED').sort(byStart)) {
    if (booking.sitterProfile) latest.set(booking.sitterProfile.userId, booking)
  }
  return [...latest.values()].sort(byStart).reverse().slice(0, BOOK_AGAIN_LIMIT)
}

export function DashboardPage() {
  const { user } = useAuth()
  const query = useBookings()
  const requests = useSittingRequests()
  const serviceTypes = useServiceTypes()
  useDocumentTitle('Home')

  const mine = (query.data ?? []).filter((booking) => booking.ownerId === user?.id)
  const upcoming = mine.filter((booking) => isUpcoming(booking)).sort(byStart)
  const accepted = upcoming.filter((booking) => booking.status === 'ACCEPTED')
  const waiting = upcoming.filter((booking) => booking.status === 'PENDING' && booking.sitterProfile)
  const again = finishedBySitter(mine)
  const hasPets = Boolean(user?.pets.length)

  return (
    <div className={styles.page}>
      <div className={styles.main}>
        {requests.length > 0 ? (
          <Link to={paths.sitterToday} className={styles.notice}>
            {requests.length === 1 ? '1 sitting request to answer' : `${requests.length} sitting requests to answer`}
            <ChevronRight size={18} aria-hidden="true" />
          </Link>
        ) : null}
        {query.isLoading ? (
          <Skeleton height="15rem" />
        ) : query.isError ? (
          <ErrorState message="We couldn’t load your bookings." onRetry={() => void query.refetch()} />
        ) : (
          <section>
            <Manul width={112} className={styles.manul} />
            <NextVisit next={accepted[0]} hasPets={hasPets} />
          </section>
        )}
        {hasPets && serviceTypes.data?.length ? (
          <Section title="Book care">
            <div className={styles.tiles}>
              {serviceTypes.data.map((type) => (
                <Link
                  key={type.code}
                  to={`${paths.sitters}?service=${encodeURIComponent(type.code)}`}
                  className={styles.tile}
                >
                  <ServiceIcon type={type} />
                  {type.name}
                </Link>
              ))}
            </div>
          </Section>
        ) : null}
      </div>
      <div className={styles.aside}>
        {accepted.length > 1 ? (
          <Section title="After that">
            {accepted.slice(1, 4).map((booking) => (
              <BookingRow key={booking.id} booking={booking} party="owner" />
            ))}
          </Section>
        ) : null}
        {waiting.length > 0 ? (
          <Section title="Waiting for a reply">
            {waiting.map((booking) => (
              <BookingRow key={booking.id} booking={booking} party="owner" />
            ))}
          </Section>
        ) : null}
        {again.length > 0 ? (
          <Section title="Book again">
            {again.map((booking) => (
              <BookAgain key={booking.id} booking={booking} />
            ))}
          </Section>
        ) : null}
      </div>
    </div>
  )
}

function NextVisit({ next, hasPets }: { next: Booking | undefined; hasPets: boolean }) {
  if (next) {
    const start = new Date(next.startTime)
    const service = next.sitterService?.serviceType.name ?? 'Visit'
    const started = start <= new Date()
    return (
      <div className={styles.hero}>
        <div className={styles.heroCopy}>
          <Text size="sm" weight="semibold" className={styles.eyebrow}>
            {started ? 'Happening now' : 'Next visit'}
          </Text>
          <Heading level={1}>
            {started
              ? `${next.pet.name} is with ${firstName(next.sitterProfile?.user, 'your sitter')}`
              : `${dayLabel(start)}, ${timeLabel(start)}`}
          </Heading>
          <Text tone="inverse">
            {service} for {next.pet.name} with {firstName(next.sitterProfile?.user, 'your sitter')}
          </Text>
        </div>
        <ButtonLink to={paths.booking(next.id)} variant="secondary" className={styles.heroAction}>
          View booking
        </ButtonLink>
      </div>
    )
  }

  return (
    <div className={styles.hero}>
      <div className={styles.heroCopy}>
        <Heading level={1}>{hasPets ? 'No visits booked yet' : 'Who are we looking after?'}</Heading>
        <Text tone="inverse">
          {hasPets ? 'Find someone who is free when you’re away.' : 'Add your first pet, then you can book a sitter.'}
        </Text>
      </div>
      <ButtonLink to={hasPets ? paths.sitters : paths.petNew} variant="secondary" className={styles.heroAction}>
        {hasPets ? 'Find a sitter' : 'Add a pet'}
      </ButtonLink>
    </div>
  )
}

function BookAgain({ booking }: { booking: Booking }) {
  const sitter = booking.sitterProfile
  if (!sitter) return null
  const search = new URLSearchParams({ pet: String(booking.petId) })
  if (booking.sitterService) search.set('service', booking.sitterService.type)

  return (
    <Card className={layout.media}>
      <Avatar alt="" fallback={initials(sitter.user)} />
      <div className={layout.mediaCopy}>
        <Text weight="bold">{fullName(sitter.user, 'Your sitter')}</Text>
        <Text size="sm" tone="secondary">
          {booking.sitterService?.serviceType.name ?? 'Visit'} for {booking.pet.name},{' '}
          {dayLabel(new Date(booking.startTime))}
        </Text>
      </div>
      <ButtonLink to={`${paths.sitter(sitter.userId)}?${search}`} variant="secondary" size="sm">
        Book<span className="visually-hidden"> {fullName(sitter.user, 'this sitter')} again</span>
      </ButtonLink>
    </Card>
  )
}
