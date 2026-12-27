import { differenceInCalendarDays, format, isSameYear } from 'date-fns'
import { firstName } from '@/shared/lib/format'
import type { Booking } from '@/shared/types/api'
import { shownStatus } from './booking-lists'

/** 'today', 'tomorrow', 'on Monday' within a week, then 'on January 25'. Goes at the end of a sentence. */
export function nearDay(date: Date, now = new Date()) {
  const days = differenceInCalendarDays(date, now)
  if (days === 0) return 'today'
  if (days === 1) return 'tomorrow'
  if (days > 1 && days < 7) return `on ${format(date, 'EEEE')}`
  return `on ${format(date, isSameYear(date, now) ? 'MMMM d' : 'MMMM d, yyyy')}`
}

/** 'today', 'tomorrow', 'in 9 days'. */
export function daysAway(date: Date, now = new Date()) {
  const days = differenceInCalendarDays(date, now)
  if (days <= 0) return 'today'
  return days === 1 ? 'tomorrow' : `in ${days} days`
}

export function isOvernight(booking: Booking) {
  return Boolean(booking.sitterService?.serviceType.overnight)
}

/** 'Overnight, 3 nights', or only the name of daytime care. */
export function careLabel(booking: Booking) {
  const name = booking.sitterService?.serviceType.name ?? 'Any care'
  if (!isOvernight(booking)) return name
  const nights = Math.max(1, differenceInCalendarDays(new Date(booking.endTime), new Date(booking.startTime)))
  return `${name}, ${nights === 1 ? '1 night' : `${nights} nights`}`
}

/** What is next for a pet, from its nearest upcoming booking. */
export function petStatus(booking: Booking | undefined, now = new Date()) {
  if (!booking) return 'No visits booked'
  const sitter = firstName(booking.sitterProfile?.user, 'a sitter')
  if (shownStatus(booking, now) === 'PENDING') {
    return booking.sitterProfile ? `Waiting for ${sitter} to reply` : 'Open request, no sitter yet'
  }
  const start = new Date(booking.startTime)
  if (start <= now) return `With ${sitter} now`
  return `${isOvernight(booking) ? 'Staying' : 'Time'} with ${sitter} ${nearDay(start, now)}`
}
