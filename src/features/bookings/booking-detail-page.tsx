import { ChevronRight } from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import { useAuth } from '@/features/auth/use-auth'
import { petCareItems } from '@/features/pets/pet-care-items'
import { ReviewForm } from '@/features/reviews'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { fullName, inSentence, initials, money, visitLabel } from '@/shared/lib/format'
import { petTypeLabel } from '@/shared/lib/labels'
import { Avatar, BackLink, Card, DescriptionList, ErrorState, Heading, Section, Skeleton, Text } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useBookings } from './api'
import { BookingActions } from './booking-actions'
import { bookingHeadline } from './booking-headline'
import { BookingPicture } from './booking-picture'
import { BookingProgress } from './booking-progress'
import { NotesEditor } from './notes-editor'
import { careLabel } from './visit-words'
import { bookingParty, canEditOwnerNotes, canEditSitterNotes } from './transitions'

export function BookingDetailPage() {
  const params = useParams()
  const { pathname } = useLocation()
  const bookingId = Number(params.bookingId)
  const { user } = useAuth()
  const query = useBookings()
  const booking = query.data?.find((item) => item.id === bookingId)
  useDocumentTitle(booking ? `Booking for ${booking.pet.name}` : 'Booking')

  if (query.isLoading) return <Skeleton height="18rem" />
  if (query.isError) return <ErrorState message="We couldn’t load bookings." onRetry={() => void query.refetch()} />
  if (!booking || !user)
    return <ErrorState title="Booking not found" message="It isn’t in your owner or sitter list." />

  const party = bookingParty(booking, user.id)
  const subjectUserId = party === 'owner' ? booking.sitterProfile?.userId : booking.ownerId
  const canReview = booking.status === 'COMPLETED' && party != null && subjectUserId != null
  const end = new Date(booking.endTime)
  const { pet, sitterProfile } = booking

  return (
    <div className={`${layout.stack} ${layout.narrow}`}>
      {pathname.startsWith(paths.sitterToday + '/') ? (
        <BackLink to={paths.sitterCalendar}>Calendar</BackLink>
      ) : (
        <BackLink to={paths.bookings}>Bookings</BackLink>
      )}
      <div className={layout.media}>
        <BookingPicture booking={booking} party={party} />
        <div className={layout.mediaCopy}>
          <Heading level={1}>{bookingHeadline(booking, party)}</Heading>
          <Text tone="secondary">
            {careLabel(booking)} for {pet.name}
          </Text>
        </div>
      </div>
      {sitterProfile ? <BookingProgress booking={booking} party={party} /> : null}
      {party === 'sitter' ? (
        <Card className={layout.media}>
          <Avatar src={booking.owner.picture} alt="" fallback={initials(booking.owner)} />
          <div className={layout.mediaCopy}>
            <Text weight="semibold">{fullName(booking.owner, 'Owner')}</Text>
            <Text size="sm">
              <a href={`mailto:${booking.owner.email}`}>{booking.owner.email}</a>
            </Text>
          </div>
        </Card>
      ) : sitterProfile ? (
        <Link to={paths.sitter(sitterProfile.userId)} className={layout.cardLink}>
          <Card interactive>
            <div className={layout.media}>
              <Avatar src={sitterProfile.user.picture} alt="" fallback={initials(sitterProfile.user)} />
              <div className={layout.mediaCopy}>
                <Text weight="semibold">{fullName(sitterProfile.user, 'Your sitter')}</Text>
                <Text size="sm" tone="secondary">
                  View profile
                </Text>
              </div>
              <ChevronRight size={18} aria-hidden="true" />
            </div>
          </Card>
        </Link>
      ) : (
        <Text tone="secondary">Sitters can’t see open requests. To get a reply, request a sitter from Search.</Text>
      )}
      <Card>
        <DescriptionList
          items={[
            { label: 'Care', value: careLabel(booking) },
            { label: 'When', value: visitLabel(new Date(booking.startTime), end) },
            {
              label: 'Pet',
              value:
                party === 'owner' ? (
                  <Link to={paths.pet(pet.id)}>{pet.name}</Link>
                ) : (
                  `${pet.name}, ${petTypeLabel[pet.type]}`
                ),
            },
            ...(sitterProfile ? [{ label: 'Total', value: money(booking.price) }] : []),
          ]}
        />
      </Card>
      {booking.status === 'ACCEPTED' && party === 'sitter' && new Date() < end ? (
        <Text size="sm" tone="secondary">
          The visit ends {inSentence(end)}. It’s marked completed automatically after that.
        </Text>
      ) : null}
      {party === 'sitter' ? <BookingActions booking={booking} party={party} /> : null}
      {party === 'sitter' ? (
        <Section title={`Caring for ${pet.name}`}>
          <Card>
            <DescriptionList items={[{ label: 'Breed', value: pet.breed }, ...petCareItems(pet)]} />
          </Card>
        </Section>
      ) : null}
      <NotesEditor
        key={`owner-${booking.updatedAt}`}
        bookingId={booking.id}
        label={party === 'sitter' ? 'Note from the owner' : 'Your note to the sitter'}
        field="ownerNotes"
        value={booking.ownerNotes}
        editable={canEditOwnerNotes(booking, party)}
      />
      <NotesEditor
        key={`sitter-${booking.updatedAt}`}
        bookingId={booking.id}
        label={party === 'sitter' ? 'Your note to the owner' : 'Note from the sitter'}
        field="sitterNotes"
        value={booking.sitterNotes}
        editable={canEditSitterNotes(booking, party)}
      />
      {canReview && subjectUserId ? (
        <Section title="Leave a review">
          <Card>
            <ReviewForm bookingId={booking.id} subjectUserId={subjectUserId} />
          </Card>
        </Section>
      ) : null}
      {party === 'owner' ? <BookingActions booking={booking} party={party} /> : null}
    </div>
  )
}
