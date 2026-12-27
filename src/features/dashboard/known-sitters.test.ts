import { expect, it } from 'vitest'
import type { Booking } from '@/shared/types/api'
import { knownSitters, lookedAfter } from './known-sitters'

const visit = (sitter: number, day: string, pet = 'Bars', status = 'COMPLETED') =>
  ({ status, startTime: `${day}T12:00:00Z`, pet: { name: pet }, sitterProfile: { userId: sitter } }) as Booking

it('groups finished visits by sitter, latest first', () => {
  const groups = knownSitters([visit(1, '2026-10-02'), visit(2, '2026-11-02'), visit(1, '2026-12-02'), visit(3, '2026-12-03', 'Bars', 'CANCELLED')])
  expect(groups.map((group) => [group[0]!.sitterProfile!.userId, group.length])).toEqual([
    [1, 2],
    [2, 1],
  ])
})

it('says who they looked after and when', () => {
  const now = new Date('2026-12-26T12:00:00Z')
  expect(lookedAfter([visit(1, '2026-12-02'), visit(1, '2026-10-02')], now)).toBe('Looked after Bars twice, last in December')
  expect(lookedAfter([visit(1, '2025-10-02', 'Luna')], now)).toBe('Looked after Luna once, in October 2025')
  expect(lookedAfter([visit(1, '2026-12-02'), visit(1, '2026-12-01', 'Luna'), visit(1, '2026-11-01')], now)).toBe(
    'Looked after Bars and Luna 3 times, last in December',
  )
})
