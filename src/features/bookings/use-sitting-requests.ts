import { useAuth } from '@/features/auth/use-auth'
import { byStart, isOpenRequest } from './booking-lists'
import { useBookings } from './api'

/** Requests this sitter can still answer, soonest first. */
export function useSittingRequests() {
  const { user } = useAuth()
  const { data = [] } = useBookings()
  return data.filter((booking) => booking.sitterProfile?.userId === user?.id && isOpenRequest(booking)).sort(byStart)
}
