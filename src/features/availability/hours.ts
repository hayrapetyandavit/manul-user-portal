import { format } from 'date-fns'
import type { WeeklyHoursDay } from '@/shared/types/api'
import { parseTimeToMinutes } from './coverage'

export const WEEKDAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const

export function weekdayName(weekday: number) {
  return WEEKDAY_NAMES[weekday - 1] ?? 'Day'
}

export function deviceZoneLabel(now = new Date()) {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const offsetMin = -now.getTimezoneOffset()
  const sign = offsetMin >= 0 ? '+' : '-'
  const abs = Math.abs(offsetMin)
  const hours = Math.floor(abs / 60)
  const minutes = abs % 60
  const offset = minutes === 0 ? `UTC${sign}${hours}` : `UTC${sign}${hours}:${String(minutes).padStart(2, '0')}`
  return `${zone} (${offset})`
}

function luxonWeekday(date: Date, utc: boolean) {
  const day = utc ? date.getUTCDay() : date.getDay()
  return day === 0 ? 7 : day
}

function formatMinutes(minutes: number) {
  if (minutes === 1440) return '24:00'
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`
}

function utcMonday(now = new Date()) {
  const day = now.getUTCDay()
  const delta = day === 0 ? -6 : 1 - day
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + delta))
}

function localMonday(now = new Date()) {
  const day = now.getDay()
  const delta = day === 0 ? -6 : 1 - day
  const monday = new Date(now)
  monday.setHours(0, 0, 0, 0)
  monday.setDate(monday.getDate() + delta)
  return monday
}

function utcInstant(weekday: number, time: string, now = new Date()) {
  const minutes = parseTimeToMinutes(time)
  return new Date(utcMonday(now).getTime() + (weekday - 1) * 86_400_000 + minutes * 60_000)
}

function localInstant(weekday: number, time: string, now = new Date()) {
  const minutes = parseTimeToMinutes(time)
  const date = localMonday(now)
  date.setDate(date.getDate() + (weekday - 1))
  if (minutes === 1440) {
    date.setDate(date.getDate() + 1)
    return date
  }
  date.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0)
  return date
}

type Piece = { weekday: number; startMinute: number; endMinute: number }

function mergePieces(pieces: Piece[]) {
  const grouped = new Map<number, Piece[]>()
  for (const piece of pieces) {
    const list = grouped.get(piece.weekday) ?? []
    list.push(piece)
    grouped.set(piece.weekday, list)
  }

  const days: WeeklyHoursDay[] = []
  for (const [weekday, list] of grouped) {
    const sorted = [...list].sort((a, b) => a.startMinute - b.startMinute)
    const current = { ...sorted[0] }
    for (const next of sorted.slice(1)) {
      if (next.startMinute > current.endMinute) {
        throw new Error(
          `${weekdayName(weekday)} would need two separate windows after converting to UTC. Adjust that day so the hours stay in one block.`,
        )
      }
      current.endMinute = Math.max(current.endMinute, next.endMinute)
    }
    if (current.endMinute <= current.startMinute) {
      throw new Error(`${weekdayName(weekday)} needs an end time after the start.`)
    }
    days.push({
      weekday,
      start: formatMinutes(current.startMinute),
      end: formatMinutes(current.endMinute),
    })
  }
  return days.sort((a, b) => a.weekday - b.weekday)
}

function splitAcrossMidnights(start: Date, end: Date, utc: boolean): Piece[] {
  const pieces: Piece[] = []
  let cursor = new Date(start)
  while (cursor < end) {
    const boundary = utc
      ? new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth(), cursor.getUTCDate() + 1))
      : new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 1)
    const sliceEnd = boundary < end ? boundary : end
    const startMinute = utc ? cursor.getUTCHours() * 60 + cursor.getUTCMinutes() : cursor.getHours() * 60 + cursor.getMinutes()
    const endMinute = sliceEnd.getTime() === boundary.getTime()
      ? 1440
      : utc
        ? sliceEnd.getUTCHours() * 60 + sliceEnd.getUTCMinutes()
        : sliceEnd.getHours() * 60 + sliceEnd.getMinutes()
    pieces.push({ weekday: luxonWeekday(cursor, utc), startMinute, endMinute })
    cursor = sliceEnd
  }
  return pieces
}

export function tryUtcDaysToLocal(days: WeeklyHoursDay[], now = new Date()) {
  try {
    return utcDaysToLocal(days, now)
  } catch {
    return null
  }
}

/** Stored UTC weekly hours, shown as one window per weekday on this device. */
export function utcDaysToLocal(days: WeeklyHoursDay[], now = new Date()) {
  const pieces = days.flatMap((day) => {
    const start = utcInstant(day.weekday, day.start, now)
    const end = utcInstant(day.weekday, day.end, now)
    return splitAcrossMidnights(start, end, false)
  })
  return mergePieces(pieces)
}

/** Device-time weekly hours, ready for the API’s UTC weekday clocks. */
export function localDaysToUtc(days: WeeklyHoursDay[], now = new Date()) {
  const pieces = days.flatMap((day) => {
    const start = localInstant(day.weekday, day.start, now)
    const end = localInstant(day.weekday, day.end, now)
    return splitAcrossMidnights(start, end, true)
  })
  return mergePieces(pieces)
}

export function formatClock(time: string, compact = false) {
  if (time === '24:00') return 'midnight'
  const [hours, minutes] = time.split(':').map(Number)
  const pattern = compact && minutes === 0 ? 'h a' : 'h:mm a'
  return format(new Date(2026, 0, 5, hours, minutes), pattern)
}

export function formatClockRange(start: string, end: string) {
  return `${formatClock(start)} – ${formatClock(end)}`
}
