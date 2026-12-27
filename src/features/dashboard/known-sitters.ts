import { format, isSameYear } from 'date-fns'
import { byStart } from '@/features/bookings/booking-lists'
import type { Booking } from '@/shared/types/api'

const LIMIT = 4

/** Finished visits by sitter, latest first. */
export function knownSitters(bookings: Booking[]) {
  const visits = new Map<number, Booking[]>()
  for (const booking of bookings.filter((item) => item.status === 'COMPLETED').sort(byStart).reverse()) {
    const sitter = booking.sitterProfile?.userId
    if (sitter) visits.set(sitter, [...(visits.get(sitter) ?? []), booking])
  }
  return [...visits.values()].slice(0, LIMIT)
}

/** 'Looked after Bars twice, last in December'. */
export function lookedAfter(visits: Booking[], now = new Date()) {
  const latest = new Date(visits[0]!.startTime)
  const month = format(latest, isSameYear(latest, now) ? 'MMMM' : 'MMMM yyyy')
  const names = [...new Set(visits.map((visit) => visit.pet.name))]
  const pets = names.length > 2 ? 'your pets' : names.join(' and ')
  if (visits.length === 1) return `Looked after ${pets} once, in ${month}`
  return `Looked after ${pets} ${visits.length === 2 ? 'twice' : `${visits.length} times`}, last in ${month}`
}
