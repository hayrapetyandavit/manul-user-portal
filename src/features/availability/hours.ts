import type { WeeklyWindow } from '@/shared/types/api'

export const MINUTES_PER_DAY = 24 * 60

const WEEKDAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const

/** ISO weekday, Monday = 1 through Sunday = 7. */
export function weekdayName(weekday: number) {
  return WEEKDAY_NAMES[weekday - 1] ?? 'Day'
}

/** Clock times as the time inputs hold them. A window may end at '24:00'. */
export type ClockWindow = { start: string; end: string }

export type DayHours = { weekday: number; windows: ClockWindow[] }

export function parseTimeToMinutes(value: string) {
  const match = /^(\d{2}):(\d{2})$/.exec(value)
  return match ? Number(match[1]) * 60 + Number(match[2]) : Number.NaN
}

export function formatMinutes(minutes: number) {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`
}

export function weekFromWindows(windows: WeeklyWindow[]): DayHours[] {
  return [1, 2, 3, 4, 5, 6, 7].map((weekday) => ({
    weekday,
    windows: windows
      .filter((window) => window.weekday === weekday)
      .sort((a, b) => a.startMinute - b.startMinute)
      .map((window) => ({ start: formatMinutes(window.startMinute), end: formatMinutes(window.endMinute) })),
  }))
}

export function windowsFromWeek(week: DayHours[]): WeeklyWindow[] {
  return week.flatMap((day) =>
    day.windows.map((window) => ({
      weekday: day.weekday,
      startMinute: parseTimeToMinutes(window.start),
      endMinute: parseTimeToMinutes(window.end),
    })),
  )
}

/** First problem the API would reject, or null. Windows on one day may touch but not overlap. */
export function weekError(week: DayHours[]) {
  for (const day of week) {
    const windows = windowsFromWeek([day]).sort((a, b) => a.startMinute - b.startMinute)
    if (windows.some((window) => !(window.endMinute > window.startMinute))) {
      return `${weekdayName(day.weekday)} needs an end time after the start.`
    }
    if (windows.some((window, index) => index > 0 && window.startMinute < windows[index - 1].endMinute)) {
      return `${weekdayName(day.weekday)} has hours that overlap.`
    }
  }
  return null
}

/** 'midnight', '9 AM' or '9:30 AM', for reading rather than editing. */
export function formatClock(minutes: number) {
  if (minutes % MINUTES_PER_DAY === 0) return 'midnight'
  const hour = Math.floor(minutes / 60)
  const rest = minutes % 60
  return `${hour % 12 || 12}${rest ? `:${String(rest).padStart(2, '0')}` : ''} ${hour < 12 ? 'AM' : 'PM'}`
}
