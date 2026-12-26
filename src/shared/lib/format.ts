import { differenceInCalendarDays, differenceInYears, format, formatDistanceToNow, isSameDay, isToday, isTomorrow, parseISO } from 'date-fns'

export function fullName(
  person: { firstName: string | null; lastName: string | null } | null | undefined,
  fallback = 'Unnamed',
) {
  const name = [person?.firstName, person?.lastName].filter(Boolean).join(' ')
  return name || fallback
}

/** 'Ani S.' For listings, where the surname is only an initial. */
export function shortName(person: { firstName: string | null; lastName: string | null }, fallback = 'Unnamed') {
  const initial = person.lastName?.trim().charAt(0)
  return [person.firstName, initial ? `${initial}.` : null].filter(Boolean).join(' ') || fallback
}

export function firstName(
  person: { firstName: string | null; lastName: string | null } | null | undefined,
  fallback: string,
) {
  return person?.firstName || person?.lastName || fallback
}

export function initials(
  person: { firstName: string | null; lastName: string | null } | null | undefined,
) {
  const letters = [person?.firstName, person?.lastName]
    .filter(Boolean)
    .map((part) => part!.slice(0, 1).toUpperCase())
  return letters.join('') || '?'
}

export function money(value: string | number | null | undefined) {
  if (value == null || value === '') return '—'
  const amount = typeof value === 'number' ? value : Number(value)
  if (Number.isNaN(amount)) return '—'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount)
}

export function formatDate(value: string, pattern = 'MMM d, yyyy') {
  return format(parseISO(value), pattern)
}

/** Around New Year, 'Jan 2' is clear without its year. */
function isNearby(date: Date) {
  return Math.abs(differenceInCalendarDays(date, new Date())) < 180
}

/** 'Today', 'Tomorrow' or 'Fri, Dec 25'. The year shows only when it could be another one. */
export function dayLabel(date: Date) {
  if (isToday(date)) return 'Today'
  if (isTomorrow(date)) return 'Tomorrow'
  return format(date, isNearby(date) ? 'EEE, MMM d' : 'EEE, MMM d, yyyy')
}

export function timeLabel(date: Date) {
  return format(date, 'h:mm a')
}

/** 'Tomorrow, 1:00 PM to 1:45 PM', or both days when the visit ends on another one. */
export function visitLabel(start: Date, end: Date) {
  const until = isSameDay(start, end) ? timeLabel(end) : `${dayLabel(end)}, ${timeLabel(end)}`
  return `${dayLabel(start)}, ${timeLabel(start)} to ${until}`
}

/** Reads naturally in the middle of a sentence: 'tomorrow at 1:00 PM', 'on Fri, Dec 25 at 1:00 PM'. */
export function inSentence(date: Date) {
  const day = dayLabel(date)
  return `${isToday(date) || isTomorrow(date) ? day.toLowerCase() : `on ${day}`} at ${timeLabel(date)}`
}

export function formatTimeRange(start: string, end: string) {
  const startDate = parseISO(start)
  const endDate = parseISO(end)
  const sameDay = format(startDate, 'yyyy-MM-dd') === format(endDate, 'yyyy-MM-dd')
  if (sameDay) {
    return `${format(startDate, 'MMM d, yyyy · h:mm a')} – ${format(endDate, 'h:mm a')}`
  }
  return `${format(startDate, 'MMM d, h:mm a')} – ${format(endDate, 'MMM d, yyyy · h:mm a')}`
}

export function formatRelative(value: string) {
  return formatDistanceToNow(parseISO(value), { addSuffix: true })
}

export function petAge(birthDate: string) {
  const years = differenceInYears(new Date(), parseISO(birthDate))
  if (years < 1) return 'Under 1 year'
  return years === 1 ? '1 year' : `${years} years`
}

export function experienceLabel(years: number | null | undefined) {
  if (years == null) return 'Experience not listed'
  if (years < 1) return 'Less than 1 year of experience'
  return years === 1 ? '1 year of experience' : `${years} years of experience`
}

export function yearsLabel(years: number) {
  if (years < 1) return 'Under a year'
  return years === 1 ? '1 year' : `${years} years`
}

export function toDateInput(value: string) {
  const date = /^(\d{4}-\d{2}-\d{2})/.exec(value)
  return date?.[1] ?? format(parseISO(value), 'yyyy-MM-dd')
}

/** Prisma DateTime fields reject a date-only string. Keep the calendar day at UTC midnight. */
export function toIsoDate(value: string) {
  if (value.includes('T')) return value
  return `${value}T00:00:00.000Z`
}

export function toDateTimeLocal(value: string) {
  return format(parseISO(value), "yyyy-MM-dd'T'HH:mm")
}

export function fromDateTimeLocal(value: string) {
  return new Date(value).toISOString()
}

export function blankToUndefined(value: string | undefined) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}
