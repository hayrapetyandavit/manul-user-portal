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
