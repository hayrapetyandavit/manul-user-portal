import { describe, expect, it } from 'vitest'
import type { Booking } from '@/shared/types/api'
import { careLabel, daysAway, nearDay, petStatus } from './visit-words'

const now = new Date(2027, 0, 9, 15, 0)

function booking(changes: Partial<Booking>, overnight = true) {
  return {
    status: 'ACCEPTED',
    startTime: new Date(2027, 0, 11, 18, 0).toISOString(),
    endTime: new Date(2027, 0, 14, 10, 0).toISOString(),
    sitterProfile: { user: { firstName: 'Ani', lastName: 'S' } },
    sitterService: { serviceType: { name: 'Overnight', overnight } },
    ...changes,
  } as Booking
}

describe('nearDay', () => {
  it('uses the shortest words that can’t be misread', () => {
    expect(nearDay(new Date(2027, 0, 9, 23, 0), now)).toBe('today')
    expect(nearDay(new Date(2027, 0, 10, 1, 0), now)).toBe('tomorrow')
    expect(nearDay(new Date(2027, 0, 15), now)).toBe('on Friday')
    expect(nearDay(new Date(2027, 0, 16), now)).toBe('on January 16')
    expect(nearDay(new Date(2028, 0, 3), now)).toBe('on January 3, 2028')
  })
})

it('counts calendar days', () => {
  expect(daysAway(new Date(2027, 0, 11, 9, 0), now)).toBe('in 2 days')
  expect(daysAway(new Date(2027, 0, 10, 9, 0), now)).toBe('tomorrow')
})

it('counts nights, not days', () => {
  expect(careLabel(booking({}))).toBe('Overnight, 3 nights')
  expect(careLabel(booking({}, false))).toBe('Overnight')
})

describe('petStatus', () => {
  it('says what is next', () => {
    expect(petStatus(undefined, now)).toBe('No visits booked')
    expect(petStatus(booking({}), now)).toBe('Staying with Ani on Monday')
    expect(petStatus(booking({ status: 'PENDING' }), now)).toBe('Waiting for Ani to reply')
    expect(petStatus(booking({ startTime: new Date(2027, 0, 9, 9, 0).toISOString() }), now)).toBe('With Ani now')
  })
})
