import type { PublicAvailability, ServiceType, WeeklyHoursDay } from '@/shared/types/api'

type Interval = { start: Date; end: Date }

type WeeklyWindow = {
  weekday: number
  startMinute: number
  endMinute: number
}

export type AvailabilityVerdict = {
  ok: boolean
  title: string
  detail: string
}

export function parseTimeToMinutes(value: string) {
  if (value === '24:00') return 1440
  const [hours, minutes] = value.split(':').map(Number)
  if (!Number.isInteger(hours) || !Number.isInteger(minutes)) return Number.NaN
  return hours * 60 + minutes
}

function utcWeekday(date: Date) {
  const day = date.getUTCDay()
  return day === 0 ? 7 : day
}

function expandWeeklyWindows(windows: WeeklyWindow[], start: Date, end: Date) {
  const byWeekday = new Map(windows.map((window) => [window.weekday, window]))
  const first = Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate())
  const last = Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate())
  const intervals: Interval[] = []

  for (let day = first; day <= last; day += 86_400_000) {
    const window = byWeekday.get(utcWeekday(new Date(day)))
    if (!window) continue
    intervals.push({
      start: new Date(day + window.startMinute * 60_000),
      end: new Date(day + window.endMinute * 60_000),
    })
  }

  return intervals
}

function isRangeCovered(intervals: Interval[], start: Date, end: Date) {
  const sorted = intervals
    .filter((interval) => interval.end > interval.start)
    .sort((a, b) => a.start.getTime() - b.start.getTime())
  let cursor = start.getTime()
  const endMs = end.getTime()

  for (const interval of sorted) {
    if (interval.start.getTime() > cursor) return false
    if (interval.end.getTime() > cursor) cursor = interval.end.getTime()
    if (cursor >= endMs) return true
  }

  return cursor >= endMs
}

function overlaps(start: Date, end: Date, otherStart: Date, otherEnd: Date) {
  return otherStart < end && otherEnd > start
}

/** Same rules as AvailabilityService.assertAvailable, then the booking overlap check. */
export function describeRequest(
  availability: Pick<PublicAvailability, 'weeklyHours' | 'overrides' | 'busy'>,
  start: Date,
  end: Date,
  serviceType?: ServiceType,
): AvailabilityVerdict {
  const blocked = availability.overrides.some(
    (item) => !item.isAvailable && overlaps(start, end, new Date(item.startTime), new Date(item.endTime)),
  )
  if (blocked) {
    return {
      ok: false,
      title: 'Not available',
      detail: 'A blocked date covers part of this time.',
    }
  }

  if (serviceType !== 'OVERNIGHT' && availability.weeklyHours.length > 0) {
    const windows = availability.weeklyHours.flatMap((day) => {
      const startMinute = parseTimeToMinutes(day.start)
      const endMinute = parseTimeToMinutes(day.end)
      if (!Number.isFinite(startMinute) || !Number.isFinite(endMinute) || endMinute <= startMinute) return []
      return [{ weekday: day.weekday, startMinute, endMinute }]
    })
    const intervals = [
      ...expandWeeklyWindows(windows, start, end),
      ...availability.overrides
        .filter((item) => item.isAvailable)
        .map((item) => ({ start: new Date(item.startTime), end: new Date(item.endTime) })),
    ]
    if (!isRangeCovered(intervals, start, end)) {
      return {
        ok: false,
        title: 'Outside weekly hours',
        detail: 'The whole visit has to sit inside their hours, or inside an extra opening.',
      }
    }
  }

  const taken = availability.busy.some((item) =>
    overlaps(start, end, new Date(item.startTime), new Date(item.endTime)),
  )
  if (taken) {
    return {
      ok: false,
      title: 'Already booked',
      detail: 'This sitter has a pending or accepted booking then.',
    }
  }

  if (serviceType === 'OVERNIGHT') {
    return {
      ok: true,
      title: 'This time is open',
      detail: 'Overnight stays aren’t limited by weekly hours. This range isn’t blocked or already booked.',
    }
  }

  if (availability.weeklyHours.length === 0) {
    return {
      ok: true,
      title: 'This time is open',
      detail: 'This sitter hasn’t set weekly hours, and nothing blocks this range.',
    }
  }

  return {
    ok: true,
    title: 'This time is open',
    detail: 'It fits their weekly hours, and it isn’t already booked.',
  }
}

export function closedWeekdayNames(days: WeeklyHoursDay[], names: readonly string[]) {
  const open = new Set(days.map((day) => day.weekday))
  return names.filter((_, index) => !open.has(index + 1))
}
