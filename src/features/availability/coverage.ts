import type { AvailableInterval } from '@/shared/types/api'

export type AvailabilityVerdict = {
  ok: boolean
  title: string
  detail: string
}

/** The API already applied hours, date changes and bookings. One free interval must hold the whole visit. */
export function describeRequest(intervals: AvailableInterval[], start: Date, end: Date): AvailabilityVerdict {
  const covered = intervals.some((item) => new Date(item.startTime) <= start && new Date(item.endTime) >= end)
  if (covered) {
    return { ok: true, title: 'This time is open', detail: 'The sitter is free for the whole visit.' }
  }
  return {
    ok: false,
    title: 'Not available',
    detail: 'The whole visit has to fit inside one of the sitter’s free times.',
  }
}
