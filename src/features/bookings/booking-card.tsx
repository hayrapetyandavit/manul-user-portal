import { Link } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import { formatTimeRange, fullName, money } from '@/shared/lib/format'
import { serviceTypeLabel } from '@/shared/lib/labels'
import type { Booking } from '@/shared/types/api'
import { Card, Text } from '@/shared/ui'
import { BookingStatusBadge } from './booking-status-badge'
import styles from './bookings.module.css'

export function BookingCard({ booking, viewerId }: { booking: Booking; viewerId: number }) {
  const asSitter = booking.sitterProfile?.userId === viewerId
  const who = asSitter ? fullName(booking.owner, 'Owner') : booking.sitterProfile ? `With ${fullName(booking.sitterProfile.user, 'your sitter')}` : 'Open request'
  const service = booking.sitterService ? serviceTypeLabel[booking.sitterService.type] : 'Any service'

  return (
    <Link to={paths.booking(booking.id)} className={styles.card}>
      <Card interactive>
        <div className={styles.meta}>
          <BookingStatusBadge status={booking.status} />
          <Text size="sm" weight="semibold">
            {money(booking.price)}
          </Text>
        </div>
        <Text weight="semibold">
          {booking.pet.name} · {service}
        </Text>
        <Text size="sm" tone="secondary">
          {formatTimeRange(booking.startTime, booking.endTime)}
        </Text>
        <Text size="sm" tone="muted">
          {asSitter ? `From ${who}` : who}
        </Text>
      </Card>
    </Link>
  )
}
