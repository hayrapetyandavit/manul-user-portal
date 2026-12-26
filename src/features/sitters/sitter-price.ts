import type { Visit } from '@/features/availability/free-times'
import { money } from '@/shared/lib/format'
import { servicePriceUnit } from '@/shared/lib/labels'
import { visitPrice } from '@/shared/lib/visit-price'
import type { SitterListing, SitterService } from '@/shared/types/api'

export function nightsLabel(nights: number) {
  return nights === 1 ? '1 night' : `${nights} nights`
}

/** The whole visit's price when it's known, otherwise the listed one. */
export function priceLabel(service: SitterService, visit: Visit | null, timeZone: string) {
  const listed = money(service.price)
  if (!visit) return { amount: listed, unit: servicePriceUnit(service.serviceType) }
  const { total, nights } = visitPrice(service, visit.start, visit.end, timeZone)
  if (!nights) return { amount: money(total), unit: 'for this visit' }
  return { amount: money(total), unit: nights === 1 ? 'total, 1 night' : `total, ${nightsLabel(nights)} at ${listed}` }
}

export function cheapestPrice(sitter: SitterListing, visit: Visit | null) {
  const services = sitter.sitterProfile.sitterServices
  const [cheapest] = [...services].sort((a, b) => Number(a.price) - Number(b.price))
  if (!cheapest) return null
  return { ...priceLabel(cheapest, visit, sitter.sitterProfile.timezone), from: services.length > 1 }
}
