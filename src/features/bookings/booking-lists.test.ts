import { describe, expect, it } from 'vitest'
import type { Booking, BookingStatus } from '@/shared/types/api'
import { isUpcoming, shownStatus } from './booking-lists'

const booking = (status: BookingStatus) =>
  ({ status, startTime: '2027-01-10T10:00:00Z', endTime: '2027-01-10T12:00:00Z' }) as Booking

const before = new Date('2027-01-10T09:59:00Z')
const during = new Date('2027-01-10T10:00:00Z')

describe('unanswered requests', () => {
  it('are pending and upcoming before the start time', () => {
    expect(shownStatus(booking('PENDING'), before)).toBe('PENDING')
    expect(isUpcoming(booking('PENDING'), before)).toBe(true)
  })

  it('are expired and past from the start time, whatever the API says so far', () => {
    for (const status of ['PENDING', 'EXPIRED'] as const) {
      expect(shownStatus(booking(status), during)).toBe('EXPIRED')
      expect(isUpcoming(booking(status), during)).toBe(false)
    }
  })
})

it('keeps an accepted visit upcoming while it is running', () => {
  expect(shownStatus(booking('ACCEPTED'), during)).toBe('ACCEPTED')
  expect(isUpcoming(booking('ACCEPTED'), during)).toBe(true)
})
