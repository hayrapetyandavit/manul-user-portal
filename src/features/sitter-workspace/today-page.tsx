import { CalendarDays } from 'lucide-react'
import { Link } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import { useAuth } from '@/features/auth/use-auth'
import { useBookings, useSittingRequests } from '@/features/bookings'
import { BookingActions } from '@/features/bookings/booking-actions'
import { byStart, isUpcoming } from '@/features/bookings/booking-lists'
import { BookingRow } from '@/features/bookings/booking-row'
import { careLabel } from '@/features/bookings/visit-words'
import { PetPhoto } from '@/features/pets/pet-photo'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { firstName, money, petAge, visitLabel } from '@/shared/lib/format'
import { healthLabel, temperamentLabel } from '@/shared/lib/labels'
import type { Booking } from '@/shared/types/api'
import { Badge, ButtonLink, Card, EmptyState, ErrorState, Heading, Section, Skeleton, Text } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { OpenHoursSummary } from './open-hours-summary'
import styles from './today.module.css'

const COMING_UP_LIMIT = 5

export function SitterTodayPage() {
  const { user } = useAuth()
  const query = useBookings()
  const requests = useSittingRequests()
  useDocumentTitle('Sitting')

  if (query.isLoading) return <Skeleton height="18rem" />
  if (query.isError) return <ErrorState message="We couldn’t load your visits." onRetry={() => void query.refetch()} />

  const accepted = (query.data ?? [])
    .filter((booking) => booking.sitterProfile?.userId === user?.id && booking.status === 'ACCEPTED')
    .sort(byStart)
  const comingUp = accepted.filter((booking) => isUpcoming(booking))
  const finished = accepted.filter((booking) => !isUpcoming(booking))
  const hasServices = Boolean(user?.sitterProfile?.sitterServices.length)

  return (
    <div className={styles.page}>
      <div className={styles.main}>
        <Heading level={1}>
          {requests.length === 0
            ? 'No requests waiting'
            : requests.length === 1
              ? '1 request to answer'
              : `${requests.length} requests to answer`}
        </Heading>
        {hasServices ? null : (
          <Card className={layout.tight}>
            <Heading level={2}>Add a service to get requests</Heading>
            <Text tone="secondary">Owners only find sitters who offer at least one service.</Text>
            <div>
              <ButtonLink to={paths.sitterServices}>Add a service</ButtonLink>
            </div>
          </Card>
        )}
        {requests.map((booking) => (
          <RequestCard key={booking.id} booking={booking} />
        ))}
        {finished.length > 0 ? (
          <Section title="Finished visits to close">
            {finished.map((booking) => (
              <Card key={booking.id} className={layout.tight}>
                <Text weight="semibold">
                  {booking.sitterService?.serviceType.name ?? 'Visit'} for {booking.pet.name}
                </Text>
                <Text size="sm" tone="secondary">
                  {visitLabel(new Date(booking.startTime), new Date(booking.endTime))}
                </Text>
                <BookingActions booking={booking} party="sitter" />
              </Card>
            ))}
          </Section>
        ) : null}
      </div>
      <div className={styles.main}>
        <Section title="Coming up">
          {comingUp.length === 0 ? (
            <EmptyState
              icon={<CalendarDays size={20} />}
              title="Nothing booked"
              description="Visits you accept show up here."
            />
          ) : (
            <div>
              {comingUp.slice(0, COMING_UP_LIMIT).map((booking) => (
                <BookingRow key={booking.id} booking={booking} party="sitter" />
              ))}
            </div>
          )}
          {comingUp.length > COMING_UP_LIMIT ? <Link to={paths.sitterCalendar}>See all in Calendar</Link> : null}
        </Section>
        <OpenHoursSummary />
      </div>
    </div>
  )
}

function RequestCard({ booking }: { booking: Booking }) {
  const { pet } = booking
  const owner = firstName(booking.owner, 'The owner')
  return (
    <article className={styles.request} aria-label={`Request for ${pet.name}`}>
      <PetPhoto pet={pet} className={pet.photo ? styles.photo : styles.noPhoto} iconSize={56} eager />
      <div className={styles.details}>
        <div className={layout.between}>
          <div>
            <Heading level={2}>
              {pet.name}, {pet.breed}
            </Heading>
            <Text size="sm" tone="secondary">
              {petAge(pet.birthDate)}, {Number(pet.weightKg)} kg, {temperamentLabel[pet.temperament].toLowerCase()}
            </Text>
          </div>
          <span className={styles.price}>
            <strong>{money(booking.price)}</strong>
            <span>{careLabel(booking)}</span>
          </span>
        </div>
        <p className={styles.when}>
          <CalendarDays size={20} aria-hidden="true" />
          {visitLabel(new Date(booking.startTime), new Date(booking.endTime))}
        </p>
        {pet.generalHealth === 'NEEDS_ADDITIONAL_CARE' ? (
          <div>
            <Badge tone="warning">{healthLabel[pet.generalHealth]}</Badge>
          </div>
        ) : null}
        {pet.description ? <p className={styles.quote}>{pet.description}</p> : null}
        {booking.ownerNotes ? (
          <p className={styles.quote}>
            {owner}: {booking.ownerNotes}
          </p>
        ) : null}
        <div className={styles.answer}>
          <BookingActions booking={booking} party="sitter" />
        </div>
        <Link to={paths.sitterBooking(booking.id)} className={styles.more}>
          All details
        </Link>
      </div>
    </article>
  )
}
