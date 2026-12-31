import { describe, expect, it } from 'vitest'
import type { SitterListing } from '@/shared/types/api'
import { listedUnit } from './sitter-price'
import { readSort, sortSitters } from './sort-sitters'

function sitter(id: number, averageRating: number | null, reviewCount: number, prices: number[]) {
  return {
    id,
    averageRating,
    reviewCount,
    repeatOwners: 0,
    sitterProfile: {
      timezone: 'UTC',
      photos: [],
      sitterServices: prices.map((price) => ({ price: String(price), serviceType: { overnight: false } })),
    },
  } as unknown as SitterListing
}

const single = sitter(1, 5, 1, [30])
const proven = sitter(2, 4.9, 30, [40, 25])
const fresh = sitter(3, null, 0, [9])
const poor = sitter(4, 2, 5, [100])
const ids = (sort: string | null) => sortSitters([fresh, single, poor, proven], readSort(sort), null).map(({ id }) => id)

describe('sortSitters', () => {
  it('puts many good reviews above one perfect one, and a bad record last', () => {
    expect(ids(null)).toEqual([2, 1, 3, 4])
  })

  it('compares prices as numbers, by the cheapest service', () => {
    expect(ids('price')).toEqual([3, 2, 1, 4])
  })

  it('puts sitters without a rating last among the top rated', () => {
    expect(ids('rating')).toEqual([1, 2, 4, 3])
  })

  it('falls back when the address holds nonsense', () => {
    expect(ids('cheapest')).toEqual(ids(null))
  })
})

describe('listedUnit', () => {
  const type = (overnight: boolean) => ({ overnight }) as Parameters<typeof listedUnit>[0]['serviceType']

  it('says what the price buys', () => {
    expect(listedUnit({ serviceType: type(true), durationMin: 30 })).toBe('per night')
    expect(listedUnit({ serviceType: type(false), durationMin: 30 })).toBe('for 30 min')
    expect(listedUnit({ serviceType: type(false), durationMin: null })).toBe('per visit')
  })
})
