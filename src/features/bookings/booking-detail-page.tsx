import { Link, useParams } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import { useAuth } from '@/features/auth/use-auth'
import { petCareItems } from '@/features/pets/pet-care-items'
import { ReviewForm } from '@/features/reviews'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { formatTimeRange, fullName, money } from '@/shared/lib/format'
import { petTypeLabel, serviceTypeLabel } from '@/shared/lib/labels'
import { Card, DescriptionList, ErrorState, PageHeader, Section, Skeleton, Text } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useBookings } from './api'
import { BookingActions } from './booking-actions'
import { BookingStatusBadge } from './booking-status-badge'
import { BookingTimeline } from './booking-timeline'
import { NotesEditor } from './notes-editor'
import { bookingParty, canEditOwnerNotes, canEditSitterNotes } from './transitions'

export function BookingDetailPage() {
  const params = useParams()
  const bookingId = Number(params.bookingId)
  const { user } = useAuth()
  const query = useBookings()
  const booking = query.data?.find((item) => item.id === bookingId)
  useDocumentTitle(booking ? `Booking for ${booking.pet.name}` : 'Booking')

  if (query.isLoading) return <Skeleton height="18rem" />
  if (query.isError) return <ErrorState message="We couldn’t load bookings." onRetry={() => void query.refetch()} />
  if (!booking || !user) return <ErrorState title="Booking not found" message="It isn’t in your owner or sitter list." />

  const party = bookingParty(booking, user.id)
  const subjectUserId = party === 'owner' ? booking.sitterProfile?.userId : booking.ownerId
  const canReview = booking.status === 'COMPLETED' && party != null && subjectUserId != null

  return (
    <div className={`${layout.stack} ${layout.narrow}`}>
      <PageHeader
        title={`${booking.pet.name} · ${booking.sitterService ? serviceTypeLabel[booking.sitterService.type] : 'Open request'}`}
        description={formatTimeRange(booking.startTime, booking.endTime)}
        actions={<BookingStatusBadge status={booking.status} />}
      />
      <BookingTimeline status={booking.status} />
      {party ? <BookingActions booking={booking} party={party} /> : null}
      <Card>
        <DescriptionList
          items={[
            { label: 'Price', value: money(booking.price) },
            {
              label: 'Pet',
              value:
                party === 'owner' ? (
                  <Link to={paths.pet(booking.pet.id)}>
                    {booking.pet.name} · {petTypeLabel[booking.pet.type]}
                  </Link>
                ) : (
                  `${booking.pet.name} · ${petTypeLabel[booking.pet.type]}`
                ),
            },
            { label: 'Owner', value: fullName(booking.owner) },
            {
              label: 'Sitter',
              value: booking.sitterProfile ? (
                <Link to={paths.sitter(booking.sitterProfile.userId)}>{fullName(booking.sitterProfile.user, 'View sitter profile')}</Link>
              ) : (
                'Open request'
              ),
            },
            ...(party === 'sitter' ? [{ label: 'Owner email', value: booking.owner.email }] : []),
          ]}
        />
      </Card>
      {party === 'sitter' ? (
        <Section title={`Caring for ${booking.pet.name}`}>
          <Card>
            <DescriptionList items={[{ label: 'Breed', value: booking.pet.breed }, ...petCareItems(booking.pet)]} />
          </Card>
        </Section>
      ) : null}
      <Section title="Notes">
        <NotesEditor
          key={`owner-${booking.updatedAt}`}
          bookingId={booking.id}
          label="Owner notes"
          field="ownerNotes"
          value={booking.ownerNotes}
          editable={canEditOwnerNotes(booking, party)}
          lockedHint="Owner notes can change only while the request is pending."
        />
        <NotesEditor
          key={`sitter-${booking.updatedAt}`}
          bookingId={booking.id}
          label="Sitter notes"
          field="sitterNotes"
          value={booking.sitterNotes}
          editable={canEditSitterNotes(booking, party)}
          lockedHint="Sitter notes can change while the booking is pending or accepted."
        />
      </Section>
      {canReview && subjectUserId ? (
        <Section title="Leave a review">
          <Text size="sm" tone="secondary">
            Reviews are published without your name.
          </Text>
          <Card>
            <ReviewForm bookingId={booking.id} subjectUserId={subjectUserId} />
          </Card>
        </Section>
      ) : null}
      {booking.status === 'ACCEPTED' && party === 'sitter' && new Date() < new Date(booking.endTime) ? (
        <Text size="sm" tone="muted">
          You can mark this completed after {formatTimeRange(booking.startTime, booking.endTime).split('–').pop()?.trim()}.
        </Text>
      ) : null}
    </div>
  )
}
