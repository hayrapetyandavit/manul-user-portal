import { addDays, format, parse } from 'date-fns'
import type { AvailableInterval } from '@/shared/types/api'

/** All days ('2026-12-25') and clock times ('13:00') here are in the device's timezone. */

export const SLOT_STEP_MINUTES = 30
export const MAX_NIGHTS = 7
const MINUTE_MS = 60_000

export type Visit = { start: Date; end: Date }

export function toDay(date: Date) {
  return format(date, 'yyyy-MM-dd')
}

/** Null when the text isn't a real day and time, or the clocks skip that time. */
export function at(day: string, time: string) {
  const text = `${day} ${time}`
  const date = parse(text, 'yyyy-MM-dd HH:mm', new Date())
  if (Number.isNaN(date.getTime())) return null
  return format(date, 'yyyy-MM-dd HH:mm') === text ? date : null
}

export function addToDay(day: string, count: number) {
  return toDay(addDays(parse(day, 'yyyy-MM-dd', new Date()), count))
}

/** The API already applied hours, date changes and bookings. One interval must hold the whole visit. */
export function isFree(intervals: AvailableInterval[], { start, end }: Visit) {
  return intervals.some((item) => new Date(item.startTime) <= start && new Date(item.endTime) >= end)
}

/** Free time asked for in two parts comes back cut where they meet. */
export function joinIntervals(intervals: AvailableInterval[]) {
  const joined: AvailableInterval[] = []
  for (const item of [...intervals].sort((a, b) => Date.parse(a.startTime) - Date.parse(b.startTime))) {
    const last = joined.at(-1)
    if (last && Date.parse(item.startTime) <= Date.parse(last.endTime)) {
      if (Date.parse(item.endTime) > Date.parse(last.endTime)) last.endTime = item.endTime
    } else joined.push({ ...item })
  }
  return joined
}

/** Whole days from one day to another. Counts days, not hours, so a clock change makes no difference. */
export function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000)
}

/** Start times on one day that leave room for the whole visit. */
export function startTimes(intervals: AvailableInterval[], day: string, minutes: number, now: Date) {
  const times: string[] = []
  for (let minute = 0; minute < 24 * 60; minute += SLOT_STEP_MINUTES) {
    const time = `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`
    const start = at(day, time)
    if (!start || start <= now) continue
    if (isFree(intervals, { start, end: new Date(start.getTime() + minutes * MINUTE_MS) })) times.push(time)
  }
  return times
}

export function dayVisit(day: string, time: string, minutes: number): Visit | null {
  const start = at(day, time)
  return start ? { start, end: new Date(start.getTime() + minutes * MINUTE_MS) } : null
}

/** The API caps a booking at seven days, so seven nights need a pick-up no later than the drop-off time. */
export function stayVisit(day: string, dropOff: string, nights: number, pickUp: string): Visit | null {
  const start = at(day, dropOff)
  const end = start ? at(addToDay(day, nights), pickUp) : null
  return start && end && end > start && end <= addDays(start, MAX_NIGHTS) ? { start, end } : null
}

/** How many nights a stay from this day can last. */
export function nightChoices(intervals: AvailableInterval[], day: string, dropOff: string, pickUp: string, now: Date) {
  return Array.from({ length: MAX_NIGHTS }, (_, index) => index + 1).filter((nights) => {
    const visit = stayVisit(day, dropOff, nights, pickUp)
    return visit != null && visit.start > now && isFree(intervals, visit)
  })
}
