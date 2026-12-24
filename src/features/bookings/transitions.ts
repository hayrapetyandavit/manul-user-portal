import type { Booking, BookingStatus } from '@/shared/types/api'

export type BookingParty = 'owner' | 'sitter'

const allowed: Record<BookingStatus, Partial<Record<BookingParty, readonly BookingStatus[]>>> = {
  PENDING: { owner: ['CANCELLED'], sitter: ['ACCEPTED', 'DECLINED'] },
  ACCEPTED: { owner: ['CANCELLED'], sitter: ['CANCELLED', 'COMPLETED'] },
  DECLINED: {},
  CANCELLED: {},
  COMPLETED: {},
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
}
