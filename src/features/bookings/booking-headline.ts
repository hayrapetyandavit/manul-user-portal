import { firstName, inSentence } from '@/shared/lib/format'
import type { Booking } from '@/shared/types/api'
import { shownStatus } from './booking-lists'
import type { BookingParty } from './transitions'

/** Says where a booking stands in one sentence. */
export function bookingHeadline(booking: Booking, party: BookingParty | null, now = new Date()) {
  const start = new Date(booking.startTime)
  const end = new Date(booking.endTime)
  const sitter = firstName(booking.sitterProfile?.user, 'Your sitter')
  const owner = firstName(booking.owner, 'The owner')
  const pet = booking.pet.name
  const sitting = party === 'sitter'

  switch (shownStatus(booking, now)) {
    case 'PENDING':
      if (!booking.sitterProfile) return `Open request for ${pet}`
      return sitting ? `${owner} is waiting for your answer` : `Waiting for ${sitter} to reply`
    case 'ACCEPTED':
      if (end < now) return sitting ? `Your visit with ${pet} has ended` : `${pet}’s visit has ended`
      if (start <= now) return sitting ? `${pet} is with you now` : `${pet} is with ${sitter} now`
      return sitting ? `You’re booked for ${pet} ${inSentence(start)}` : `${sitter} is booked for ${pet} ${inSentence(start)}`
    case 'COMPLETED':
      return sitting ? `You looked after ${pet}` : `${sitter} looked after ${pet}`
    case 'DECLINED':
      return sitting ? 'You declined this request' : `${sitter} declined this request`
    case 'EXPIRED':
      return 'This request wasn’t answered in time'
    case 'CANCELLED':
      return 'This booking was cancelled'
  }
}
