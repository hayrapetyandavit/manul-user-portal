import { useSearchParams } from 'react-router-dom'
import { CalendarDays } from 'lucide-react'
import { paths } from '@/app/router/paths'
import { useAuth } from '@/features/auth/use-auth'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { ButtonLink, EmptyState, ErrorState, PageHeader, Skeleton, Tabs } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useBookings } from './api'
import { byStart, isUpcoming } from './booking-lists'
import { BookingRow } from './booking-row'
import type { BookingParty } from './transitions'

/** The owner's bookings, or with party="sitter" the visits other people booked with this user. */
export function BookingsPage({ party = 'owner' }: { party?: BookingParty }) {
  const { user } = useAuth()
  const query = useBookings()
  const [search, setSearch] = useSearchParams()
  const showPast = search.get('show') === 'past'
  const sitting = party === 'sitter'
  useDocumentTitle(sitting ? 'Calendar' : 'Bookings')

  const mine = (query.data ?? []).filter((booking) =>
    sitting ? booking.sitterProfile?.userId === user?.id : booking.ownerId === user?.id,
  )
  const bookings = showPast
    ? mine.filter((booking) => !isUpcoming(booking)).sort(byStart).reverse()
    : mine.filter((booking) => isUpcoming(booking)).sort(byStart)

  return (
    <div className={`${layout.stack} ${layout.narrow}`}>
      <PageHeader
        title={sitting ? 'Calendar' : 'Bookings'}
        actions={
          sitting ? (
            <ButtonLink to={paths.sitterAvailability} variant="secondary" size="sm">
              Open hours
            </ButtonLink>
          ) : undefined
        }
      />
      <Tabs
        label="Which bookings"
        value={showPast ? 'past' : 'upcoming'}
        onValueChange={(value) => setSearch(value === 'past' ? { show: 'past' } : {}, { replace: true, preventScrollReset: true })}
        items={[
          { value: 'upcoming', label: 'Upcoming' },
          { value: 'past', label: 'Past' },
        ]}
      >
        <div className={layout.tabPanel}>
          {query.isLoading ? (
            <>
              <Skeleton height="6rem" />
              <Skeleton height="6rem" />
            </>
          ) : query.isError ? (
            <ErrorState message="We couldn’t load bookings." onRetry={() => void query.refetch()} />
          ) : bookings.length === 0 ? (
            <EmptyState
              icon={<CalendarDays size={20} />}
              title={showPast ? 'Nothing here yet' : 'Nothing coming up'}
              description={
                showPast
                  ? 'Finished, declined, cancelled and expired bookings end up here.'
                  : sitting
                    ? 'When an owner requests you, the visit shows up here.'
                    : 'When you request a sitter, it shows up here.'
              }
              action={sitting || showPast ? undefined : <ButtonLink to={paths.sitters}>Find a sitter</ButtonLink>}
            />
          ) : (
            bookings.map((booking) => <BookingRow key={booking.id} booking={booking} party={party} />)
          )}
        </div>
      </Tabs>
    </div>
  )
}
