import { describe, expect, it } from 'vitest'
import type { Booking, BookingStatus } from '@/shared/types/api'
import { nextStep, searchAgain } from './next-step'

const now = new Date('2027-01-10T12:00:00')

function booking(status: BookingStatus, start: string, end: string, overnight = true) {
  return {
    petId: 7,
    status,
    startTime: new Date(start).toISOString(),
    endTime: new Date(end).toISOString(),
    owner: { firstName: 'Nora', lastName: null },
    sitterProfile: { user: { firstName: 'Ana', lastName: null } },
    sitterService: { type: overnight ? 'OVERNIGHT' : 'WALKING', serviceType: { overnight } },
  } as unknown as Booking
}

describe('nextStep', () => {
  it('follows a stay from the answer to the review', () => {
    const stay = (status: BookingStatus, start: string, end: string, reviewed = false) =>
      nextStep(booking(status, start, end), 'owner', reviewed, now)
    expect(stay('PENDING', '2027-01-12T18:00', '2027-01-14T10:00')).toContain('Ana can answer until')
    expect(stay('ACCEPTED', '2027-01-12T18:00', '2027-01-14T10:00')).toContain('Drop-off is')
    expect(stay('ACCEPTED', '2027-01-09T18:00', '2027-01-14T10:00')).toContain('Pick-up is')
    expect(stay('COMPLETED', '2027-01-07T18:00', '2027-01-09T10:00')).toContain('how it went with Ana')
    expect(stay('COMPLETED', '2027-01-07T18:00', '2027-01-09T10:00', true)).toBeNull()
  })
})

describe('searchAgain', () => {
  it('keeps the dates of a declined stay', () => {
    expect(searchAgain(booking('DECLINED', '2027-01-12T18:00', '2027-01-14T10:00'), now)).toBe(
      '/sitters?pet=7&service=OVERNIGHT&date=2027-01-12&time=18%3A00&nights=2&pickup=10%3A00',
    )
  })

  it('drops a day that has passed, and stays away while a booking is alive', () => {
    const past = ['2027-01-09T09:00', '2027-01-09T10:00'] as const
    expect(searchAgain(booking('PENDING', ...past, false), now)).toBe('/sitters?pet=7&service=WALKING')
    expect(searchAgain(booking('ACCEPTED', '2027-01-12T09:00', '2027-01-12T10:00', false), now)).toBeNull()
  })
})
