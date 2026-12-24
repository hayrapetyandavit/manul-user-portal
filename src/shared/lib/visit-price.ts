import type { SitterService } from '@/shared/types/api'

const DAY_MS = 24 * 60 * 60 * 1000

function localDay(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(date)
  const part = (type: string) => Number(parts.find((item) => item.type === type)?.value)
  return Date.UTC(part('year'), part('month') - 1, part('day')) / DAY_MS
}

/**
 * Preview of what the API charges. Overnight types are per night, counted as midnights in the
 * sitter's timezone (at least one). Keep in step with booking-price.ts in manul-api.
 */
export function visitPrice(service: Pick<SitterService, 'serviceType' | 'price'>, start: Date, end: Date, timeZone: string) {
  if (!service.serviceType.overnight) return { total: Number(service.price), nights: null }
  const nights = Math.max(1, localDay(end, timeZone) - localDay(start, timeZone))
  return { total: Number(service.price) * nights, nights }
}
