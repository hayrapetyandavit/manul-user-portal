import { paths } from '@/app/router/paths'
import { firstName, inSentence } from '@/shared/lib/format'
import type { Booking } from '@/shared/types/api'
import { differenceInCalendarDays, differenceInMinutes, format } from 'date-fns'
import { shownStatus } from './booking-lists'
import type { BookingParty } from './transitions'
import { isOvernight } from './visit-words'

/** What to expect or do now, under the headline that says where the booking stands. */
export function nextStep(booking: Booking, party: BookingParty | null, reviewed: boolean | null, now = new Date()) {
  if (!booking.sitterProfile || !party) return null
  const start = new Date(booking.startTime)
  const end = new Date(booking.endTime)
  const sitting = party === 'sitter'
  const overnight = isOvernight(booking)
  const sitter = firstName(booking.sitterProfile.user, 'The sitter')
  const owner = firstName(booking.owner, 'the owner')

  switch (shownStatus(booking, now)) {
    case 'PENDING':
      return sitting
        ? `Accept or decline before the visit starts ${inSentence(start)}.`
        : `${sitter} can answer until the visit starts ${inSentence(start)}. Nothing is booked yet.`
    case 'ACCEPTED':
      if (now < start) return `${overnight ? 'Drop-off is' : 'The visit starts'} ${inSentence(start)}.`
      if (now < end) {
        const ends = `${overnight ? 'Pick-up is' : 'The visit ends'} ${inSentence(end)}.`
        return sitting ? `${ends} It’s marked completed automatically after that.` : ends
      }
      return 'It will be marked completed soon. Then you can leave a review.'
    case 'COMPLETED':
      if (reviewed !== false) return null
      return sitting ? `You can review ${owner} below.` : `Tell other owners how it went with ${sitter}.`
    default:
      if (sitting) return null
      return start > now ? 'Someone else may be free on the same dates.' : 'You can ask someone else for another day.'
  }
}

/** The same visit in search, for an owner whose request came to nothing. A day that has passed is left out. */
export function searchAgain(booking: Booking, now = new Date()) {
  if (!['DECLINED', 'CANCELLED', 'EXPIRED'].includes(shownStatus(booking, now))) return null
  const start = new Date(booking.startTime)
  const end = new Date(booking.endTime)
  const search = new URLSearchParams({ pet: String(booking.petId) })
  if (booking.sitterService) search.set('service', booking.sitterService.type)
  if (start > now) {
    search.set('date', format(start, 'yyyy-MM-dd'))
    search.set('time', format(start, 'HH:mm'))
    if (isOvernight(booking)) {
      search.set('nights', String(Math.max(1, differenceInCalendarDays(end, start))))
      search.set('pickup', format(end, 'HH:mm'))
    } else search.set('length', String(differenceInMinutes(end, start)))
  }
  return `${paths.sitters}?${search}`
}
