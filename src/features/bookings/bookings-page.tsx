import { useMemo, useState } from 'react'
import { CalendarDays, Plus } from 'lucide-react'
import { paths } from '@/app/router/paths'
import { useAuth } from '@/features/auth/use-auth'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { BOOKING_STATUSES, bookingStatusLabel, optionsFrom } from '@/shared/lib/labels'
import type { BookingStatus } from '@/shared/types/api'
import { ButtonLink, EmptyState, ErrorState, PageHeader, Skeleton, Tabs } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useBookings } from './api'
import { BookingCard } from './booking-card'
import styles from './bookings.module.css'

export function BookingsPage() {
  const { user } = useAuth()
  const query = useBookings()
  const [role, setRole] = useState('owner')
  const [status, setStatus] = useState<'ALL' | BookingStatus>('ALL')
  useDocumentTitle('Bookings')

  const bookings = useMemo(() => {
    const rows = query.data ?? []
    return rows
      .filter((booking) => {
        const asSitter = booking.sitterProfile?.userId === user?.id
        if (role === 'sitter' ? !asSitter : asSitter || booking.ownerId !== user?.id) return false
        if (status !== 'ALL' && booking.status !== status) return false
        return true
      })
      .slice()
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
  }, [query.data, role, status, user?.id])

  return (
    <div className={layout.stack}>
      <PageHeader
        title="Bookings"
        description="Requests you made, and requests sent to you as a sitter."
        actions={
          <ButtonLink to={paths.bookingNew} variant="secondary" icon={<Plus size={16} />}>
            Open request
          </ButtonLink>
        }
      />
      <Tabs
        label="Booking role"
        value={role}
        onValueChange={setRole}
        items={[
          { value: 'owner', label: 'As owner' },
          { value: 'sitter', label: 'As sitter' },
        ]}
      />
      <div className={styles.filters} role="group" aria-label="Status">
        <FilterChip label="All" pressed={status === 'ALL'} onClick={() => setStatus('ALL')} />
        {optionsFrom(BOOKING_STATUSES, bookingStatusLabel).map((option) => (
          <FilterChip
            key={option.value}
            label={option.label}
            pressed={status === option.value}
            onClick={() => setStatus(option.value)}
          />
        ))}
      </div>
      {query.isLoading ? (
        <div className={layout.stack}>
          <Skeleton height="7rem" />
          <Skeleton height="7rem" />
        </div>
      ) : query.isError || !user ? (
        <ErrorState message="We couldn’t load bookings." onRetry={() => void query.refetch()} />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={<CalendarDays size={20} />}
          title="Nothing in this view"
          description={role === 'sitter' ? 'Accepted sitters see requests aimed at them here.' : 'Book a sitter, or save an open request.'}
          action={
            role === 'owner' ? (
              <ButtonLink to={paths.sitters}>Find a sitter</ButtonLink>
            ) : undefined
          }
        />
      ) : (
        <div className={layout.grid}>
          {bookings.map((booking) => (
            <BookingCard key={booking.id} booking={booking} viewerId={user.id} />
          ))}
        </div>
      )}
    </div>
  )
}

function FilterChip({ label, pressed, onClick }: { label: string; pressed: boolean; onClick: () => void }) {
  return (
    <button type="button" className={styles.step} data-state={pressed ? 'current' : 'upcoming'} aria-pressed={pressed} onClick={onClick}>
      {label}
    </button>
  )
}
