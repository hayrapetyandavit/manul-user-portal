import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/shared/api/http'
import { queryKeys } from '@/shared/api/query-keys'
import type { Booking, CreateBookingInput, UpdateBookingInput } from '@/shared/types/api'

export function useBookings() {
  return useQuery({
    queryKey: queryKeys.bookings,
    queryFn: () => api.get<Booking[]>('/bookings'),
    // The API completes visits on its own once they end, so an open page has to check.
    refetchInterval: 60_000,
  })
}

export function useCreateBooking() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateBookingInput) => api.post<Booking>('/bookings', input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.bookings })
    },
    // A 409 means the free times on screen are stale, so refresh them on failure too.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.availability })
    },
  })
}

export function useUpdateBooking() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: UpdateBookingInput }) =>
      api.patch<Booking>(`/bookings/${id}`, input),
    onMutate: async ({ id, input }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.bookings })
      const previous = queryClient.getQueryData<Booking[]>(queryKeys.bookings)
      queryClient.setQueryData<Booking[]>(queryKeys.bookings, (current) =>
        current?.map((booking) => (booking.id === id ? { ...booking, ...input } : booking)),
      )
      return { previous }
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(queryKeys.bookings, context.previous)
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.bookings })
      void queryClient.invalidateQueries({ queryKey: queryKeys.availability })
    },
  })
}
