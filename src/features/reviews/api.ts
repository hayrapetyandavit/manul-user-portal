import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/shared/api/http'
import { queryKeys } from '@/shared/api/query-keys'
import type { CreateReviewInput, Review, ReviewsForUser } from '@/shared/types/api'

/** What owners wrote about a sitter. Anyone can read these. */
export function useSitterReviews(userId: number) {
  return useQuery({
    queryKey: queryKeys.reviews(userId),
    queryFn: () => api.get<ReviewsForUser>(`/reviews/sitter/${userId}`),
    enabled: Number.isInteger(userId) && userId > 0,
  })
}

/** The review the signed-in person left for a booking, if any. The other side is who it's about. */
export function useOwnReview(bookingId: number, subjectUserId: number, party: 'owner' | 'sitter', enabled: boolean) {
  const query = useQuery({
    queryKey: party === 'owner' ? queryKeys.reviews(subjectUserId) : queryKeys.allReviews(subjectUserId),
    queryFn: () => api.get<ReviewsForUser>(`/reviews/${party === 'owner' ? 'sitter' : 'user'}/${subjectUserId}`),
    enabled,
  })
  return { ...query, review: query.data?.reviews.find((review) => review.bookingId === bookingId) }
}

export function useCreateReview(subjectUserId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateReviewInput) => api.post<Review>('/reviews', input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.reviews(subjectUserId) })
      void queryClient.invalidateQueries({ queryKey: queryKeys.bookings })
      void queryClient.invalidateQueries({ queryKey: queryKeys.sitters })
    },
  })
}
