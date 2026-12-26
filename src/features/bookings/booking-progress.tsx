import type { BookingStatus } from '@/shared/types/api'
import { Stepper } from '@/shared/ui'

const reached: Partial<Record<BookingStatus, number>> = { PENDING: 0, ACCEPTED: 1, COMPLETED: 2 }

/** Declined, cancelled and expired bookings have no next step, so they show no progress. */
export function BookingProgress({ status }: { status: BookingStatus }) {
  const current = reached[status]
  if (current === undefined) return null
  return <Stepper steps={['Requested', 'Accepted', 'Completed']} current={current} />
}
