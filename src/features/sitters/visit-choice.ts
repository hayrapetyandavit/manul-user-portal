import { addMonths } from 'date-fns'
import { dayVisit, SLOT_STEP_MINUTES, stayVisit, type Visit } from '@/features/availability/free-times'

export const DEFAULT_LENGTH = 60
const MAX_LENGTH = 12 * 60
export const DEFAULT_START = '09:00'
export const DEFAULT_DROP_OFF = '18:00'
export const DEFAULT_PICK_UP = '10:00'

export function lengthLabel(minutes: number) {
  if (minutes < 60) return `${minutes} min`
  return minutes === 60 ? '1 hour' : `${Number((minutes / 60).toFixed(2))} hours`
}

export const lengthOptions = Array.from({ length: MAX_LENGTH / SLOT_STEP_MINUTES }, (_, index) => {
  const minutes = (index + 1) * SLOT_STEP_MINUTES
  return { value: String(minutes), label: lengthLabel(minutes) }
})

/** The visit someone is planning. It lives in the page address, so Back, reload and links keep it. */
export type VisitChoice = {
  /** ServiceType code. Empty means any care. */
  service: string
  pet: number | null
  date: string
  /** Start, or drop-off for overnight care. */
  time: string
  /** Minutes. Used when a service has no length of its own. */
  length: number
  nights: number
  pickup: string
}

function positive(value: string | null, max: number) {
  const number = Number(value)
  return Number.isInteger(number) && number > 0 && number <= max ? number : null
}

/** Anyone can edit the address, so anything unreadable falls back to its default. */
export function readChoice(search: URLSearchParams): VisitChoice {
  const date = search.get('date') ?? ''
  const length = positive(search.get('length'), MAX_LENGTH)
  const clock = (name: string) => {
    const value = search.get(name) ?? ''
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : ''
  }
  return {
    service: search.get('service') ?? '',
    pet: positive(search.get('pet'), Number.MAX_SAFE_INTEGER),
    date: /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date)) ? date : '',
    time: clock('time'),
    length: length && length % SLOT_STEP_MINUTES === 0 ? length : DEFAULT_LENGTH,
    nights: positive(search.get('nights'), 7) ?? 1,
    pickup: clock('pickup') || DEFAULT_PICK_UP,
  }
}

const choiceKeys = ['service', 'pet', 'date', 'time', 'length', 'nights', 'pickup'] as const

/** The part of an address that describes the visit, to carry it from search to a sitter. */
export function choiceParams(search: URLSearchParams) {
  return new URLSearchParams(
    choiceKeys.flatMap((key) => {
      const value = search.get(key)
      return value ? [[key, value]] : []
    }),
  )
}

export function withParams(search: URLSearchParams, changes: Record<string, string | number | null>) {
  const next = new URLSearchParams(search)
  for (const [key, value] of Object.entries(changes)) {
    if (value === null || value === '') next.delete(key)
    else next.set(key, String(value))
  }
  return next
}

/** The visit to search for, or why the API would refuse it. No day means any time. */
export function searchVisit(choice: VisitChoice, overnight: boolean, now: Date): { visit: Visit | null; error?: string } {
  if (!choice.date) return { visit: null }
  const visit = overnight
    ? stayVisit(choice.date, choice.time || DEFAULT_DROP_OFF, choice.nights, choice.pickup)
    : dayVisit(choice.date, choice.time || DEFAULT_START, choice.length)

  if (!visit) return { visit: null, error: 'That day and time don’t work. Try another.' }
  if (visit.start <= now) return { visit: null, error: 'That time has passed. Choose a later one.' }
  if (visit.start > addMonths(now, 6)) return { visit: null, error: 'Choose a day within six months.' }
  return { visit }
}
