import type { Booking, BookingStatus } from '@/shared/types/api'

export type BookingParty = 'owner' | 'sitter'

const allowed: Record<BookingStatus, Partial<Record<BookingParty, readonly BookingStatus[]>>> = {
  PENDING: { owner: ['CANCELLED'], sitter: ['ACCEPTED', 'DECLINED'] },
  ACCEPTED: { owner: ['CANCELLED'], sitter: ['CANCELLED', 'COMPLETED'] },
  DECLINED: {},
  CANCELLED: {},
  COMPLETED: {},
  EXPIRED: {},
}

export function bookingParty(booking: Booking, userId: number): BookingParty | null {
  const isOwner = booking.ownerId === userId
  const isSitter = booking.sitterProfile?.userId === userId
  if (isOwner && !isSitter) return 'owner'
  if (isSitter && !isOwner) return 'sitter'
  return null
}

export function allowedStatuses(booking: Booking, party: BookingParty, now = new Date()) {
  return (allowed[booking.status][party] ?? []).filter((status) => {
    if (status === 'COMPLETED' && now < new Date(booking.endTime)) return false
    // Too late to answer. The API is about to expire the request.
    if (party === 'sitter' && booking.status === 'PENDING' && now >= new Date(booking.startTime)) return false
    // A visit that has started can't be cancelled. An unanswered request still can.
    if (status === 'CANCELLED' && booking.status === 'ACCEPTED' && now >= new Date(booking.startTime)) return false
    return true
  })
}

export function canEditOwnerNotes(booking: Booking, party: BookingParty | null) {
  return party === 'owner' && booking.status === 'PENDING'
}

export function canEditSitterNotes(booking: Booking, party: BookingParty | null) {
  return party === 'sitter' && (booking.status === 'PENDING' || booking.status === 'ACCEPTED')
}

export const statusActionLabel: Record<BookingStatus, string> = {
  PENDING: 'Mark pending',
  ACCEPTED: 'Accept',
  DECLINED: 'Decline',
  CANCELLED: 'Cancel booking',
  COMPLETED: 'Mark completed',
  EXPIRED: 'Mark expired',
}
