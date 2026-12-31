import type { Visit } from '@/features/availability/free-times'
import { visitPrice } from '@/shared/lib/visit-price'
import type { SitterListing } from '@/shared/types/api'

export const sortOptions = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'price', label: 'Lowest price' },
  { value: 'rating', label: 'Top rated' },
]

export type SitterSort = 'recommended' | 'price' | 'rating'

/** Anyone can edit the address, so an unknown order falls back to the usual one. */
export function readSort(value: string | null): SitterSort {
  return value === 'price' || value === 'rating' ? value : 'recommended'
}

/** One perfect review shouldn't beat thirty very good ones, so every rating starts from a few ordinary ones. */
const USUAL_RATING = 4.5
const USUAL_REVIEWS = 3

function trust({ averageRating, reviewCount }: SitterListing) {
  return ((averageRating ?? 0) * reviewCount + USUAL_RATING * USUAL_REVIEWS) / (reviewCount + USUAL_REVIEWS)
}

function lowestPrice({ sitterProfile }: SitterListing, visit: Visit | null) {
  return Math.min(
    ...sitterProfile.sitterServices.map((service) =>
      visit ? visitPrice(service, visit.start, visit.end, sitterProfile.timezone).total : Number(service.price),
    ),
  )
}

/** Ties go to sitters whose owners came back, then to those with photos. */
export function sortSitters(sitters: SitterListing[], sort: SitterSort, visit: Visit | null) {
  const usual = (a: SitterListing, b: SitterListing) =>
    trust(b) - trust(a) ||
    b.repeatOwners - a.repeatOwners ||
    b.sitterProfile.photos.length - a.sitterProfile.photos.length ||
    a.id - b.id
  return [...sitters].sort((a, b) => {
    if (sort === 'price') return lowestPrice(a, visit) - lowestPrice(b, visit) || usual(a, b)
    if (sort === 'rating') return (b.averageRating ?? 0) - (a.averageRating ?? 0) || b.reviewCount - a.reviewCount || usual(a, b)
    return usual(a, b)
  })
}
