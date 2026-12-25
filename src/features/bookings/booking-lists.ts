import type { Booking } from '@/shared/types/api'

export function byStart(a: Booking, b: Booking) {
  return Date.parse(a.startTime) - Date.parse(b.startTime)
}

/** Still ahead of its start, so an answer makes sense. */
export function isOpenRequest(booking: Booking, now = new Date()) {
  return booking.status === 'PENDING' && new Date(booking.startTime) > now
}

/** Pending or accepted, and not over yet. Everything else belongs to the past list. */
export function isUpcoming(booking: Booking, now = new Date()) {
  return (booking.status === 'PENDING' || booking.status === 'ACCEPTED') && new Date(booking.endTime) >= now
}
