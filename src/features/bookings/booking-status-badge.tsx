import type { BookingStatus } from '@/shared/types/api'
import { bookingStatusLabel } from '@/shared/lib/labels'
import { Badge } from '@/shared/ui'

const tone = {
  PENDING: 'warning',
  ACCEPTED: 'info',
  DECLINED: 'error',
  CANCELLED: 'neutral',
  COMPLETED: 'success',
  EXPIRED: 'neutral',
} as const

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return <Badge tone={tone[status]}>{bookingStatusLabel[status]}</Badge>
}
