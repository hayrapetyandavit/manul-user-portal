import { describe, expect, it } from 'vitest'
import type { Booking, BookingStatus } from '@/shared/types/api'
import { allowedStatuses } from './transitions'

const booking = (status: BookingStatus) =>
  ({ status, startTime: '2027-01-10T10:00:00Z', endTime: '2027-01-10T12:00:00Z' }) as Booking

const before = new Date('2027-01-10T09:59:00Z')
const during = new Date('2027-01-10T10:00:00Z')
const after = new Date('2027-01-10T12:00:00Z')

describe('allowedStatuses', () => {
  it('lets both sides cancel an accepted visit only before it starts', () => {
    expect(allowedStatuses(booking('ACCEPTED'), 'owner', before)).toEqual(['CANCELLED'])
    expect(allowedStatuses(booking('ACCEPTED'), 'sitter', before)).toEqual(['CANCELLED'])
    expect(allowedStatuses(booking('ACCEPTED'), 'owner', during)).toEqual([])
    expect(allowedStatuses(booking('ACCEPTED'), 'sitter', during)).toEqual([])
  })

  it('leaves only completing once the visit ends', () => {
    expect(allowedStatuses(booking('ACCEPTED'), 'owner', after)).toEqual([])
    expect(allowedStatuses(booking('ACCEPTED'), 'sitter', after)).toEqual(['COMPLETED'])
  })

  it('lets a request be answered or withdrawn only before its start time', () => {
    expect(allowedStatuses(booking('PENDING'), 'owner', before)).toEqual(['CANCELLED'])
    expect(allowedStatuses(booking('PENDING'), 'sitter', before)).toEqual(['ACCEPTED', 'DECLINED'])
    for (const status of ['PENDING', 'EXPIRED'] as const) {
      expect(allowedStatuses(booking(status), 'owner', during)).toEqual([])
      expect(allowedStatuses(booking(status), 'sitter', during)).toEqual([])
    }
  })
})
