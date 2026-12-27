import { Navigate, useParams } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { firstName, visitLabel } from '@/shared/lib/format'
import { ButtonLink, ErrorState, Heading, Skeleton, Text } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useBookings } from './api'
import { BookingPicture } from './booking-picture'
import styles from './request-sent.module.css'

export function RequestSentPage() {
  const bookingId = Number(useParams().bookingId)
  const query = useBookings()
  const booking = query.data?.find((item) => item.id === bookingId)
  useDocumentTitle('Request sent')

  // The list may still be catching up with the request that led here.
  if (!booking && query.isFetching) return <Skeleton height="18rem" />
  if (query.isError) return <ErrorState message="We couldn’t load your request." onRetry={() => void query.refetch()} />
  if (!booking) return <Navigate to={paths.bookings} replace />

  const sitter = firstName(booking.sitterProfile?.user, 'the sitter')
  const start = new Date(booking.startTime)
  return (
    <div className={styles.page}>
      <BookingPicture booking={booking} party="owner" />
      <div className={styles.copy}>
        <Heading level={1}>Sent to {sitter}</Heading>
        <Text>
          {booking.sitterService?.serviceType.name ?? 'Visit'} for {booking.pet.name}.{' '}
          {visitLabel(start, new Date(booking.endTime))}.
        </Text>
        <Text tone="secondary">It’s booked once {sitter} accepts. The answer shows up on your home page.</Text>
        <div className={layout.formActions}>
          <ButtonLink to={paths.home}>Back to home</ButtonLink>
          <ButtonLink to={paths.booking(booking.id)} variant="secondary">
            View request
          </ButtonLink>
        </div>
      </div>
    </div>
  )
}
