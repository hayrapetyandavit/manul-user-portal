import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import { firstName, initials, money, visitLabel } from '@/shared/lib/format'
import type { Booking } from '@/shared/types/api'
import { Avatar, Badge, Card, Text } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { isUpcoming, shownStatus } from './booking-lists'
import { BookingStatusBadge } from './booking-status-badge'
import type { BookingParty } from './transitions'

/** One booking in a list, told from the side of the person looking at it. */
export function BookingRow({ booking, party }: { booking: Booking; party: BookingParty }) {
  const other = party === 'sitter' ? booking.owner : booking.sitterProfile?.user
  const service = booking.sitterService?.serviceType.name ?? 'Any care'
  const title =
    party === 'sitter'
      ? `${service} for ${booking.pet.name}`
      : other
        ? `${service} with ${firstName(other, 'your sitter')}`
        : 'Open request'
  const detail = party === 'sitter' ? `From ${firstName(other, 'the owner')}` : `For ${booking.pet.name}`

  return (
    <Link to={party === 'sitter' ? paths.sitterBooking(booking.id) : paths.booking(booking.id)} className={layout.cardLink}>
      <Card interactive>
        <div className={layout.media}>
          <Avatar
            alt=""
            fallback={party === 'sitter' ? booking.pet.name.slice(0, 1).toUpperCase() : initials(other)}
            tone={party === 'sitter' ? 'amber' : 'green'}
          />
          <div className={layout.mediaCopy}>
            <Text weight="bold">{title}</Text>
            <Text size="sm" tone="secondary">
              {visitLabel(new Date(booking.startTime), new Date(booking.endTime))}
            </Text>
            <Text size="sm" tone="secondary">
              {booking.sitterProfile ? `${detail}, ${money(booking.price)}` : detail}
            </Text>
            {booking.status !== 'ACCEPTED' ? (
              <div>
                <BookingStatusBadge status={shownStatus(booking)} />
              </div>
            ) : isUpcoming(booking) ? null : (
              // Over, but the API hasn't completed it yet.
              <div>
                <Badge>Visit ended</Badge>
              </div>
            )}
          </div>
          <ChevronRight size={18} aria-hidden="true" />
        </div>
      </Card>
    </Link>
  )
}
