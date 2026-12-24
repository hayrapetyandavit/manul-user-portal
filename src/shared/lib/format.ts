import { differenceInYears, format, formatDistanceToNow, parseISO } from 'date-fns'

export function fullName(
  person: { firstName: string | null; lastName: string | null } | null | undefined,
  fallback = 'Unnamed',
) {
  const name = [person?.firstName, person?.lastName].filter(Boolean).join(' ')
  return name || fallback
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
  }).format(amount)
}

export function parseDate(value: string) {
  return parseISO(value)
}

export function formatDate(value: string, pattern = 'MMM d, yyyy') {
  return format(parseISO(value), pattern)
}

export function formatDateTime(value: string) {
  return format(parseISO(value), 'MMM d, yyyy · h:mm a')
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
