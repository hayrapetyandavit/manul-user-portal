import type { Booking, BookingStatus } from '@/shared/types/api'

export function byStart(a: Booking, b: Booking) {
  return Date.parse(a.startTime) - Date.parse(b.startTime)
}

/** Still ahead of its start, so an answer makes sense. */
export function isOpenRequest(booking: Booking, now = new Date()) {
  return booking.status === 'PENDING' && new Date(booking.startTime) > now
}

/** A request is expired from its start time on, even before the API gets round to saying so. */
export function shownStatus(booking: Booking, now = new Date()): BookingStatus {
  return booking.status === 'PENDING' && !isOpenRequest(booking, now) ? 'EXPIRED' : booking.status
}

/** Still answerable, or accepted and not over yet. Everything else belongs to the past list. */
export function isUpcoming(booking: Booking, now = new Date()) {
  return isOpenRequest(booking, now) || (booking.status === 'ACCEPTED' && new Date(booking.endTime) >= now)
}
