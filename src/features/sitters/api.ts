import { useQuery } from '@tanstack/react-query'
import { api } from '@/shared/api/http'
import { queryKeys } from '@/shared/api/query-keys'
import type { PublicUser, SitterListing } from '@/shared/types/api'

export function useSitters() {
  return useQuery({
    queryKey: queryKeys.sitters,
    queryFn: () => api.get<SitterListing[]>('/sitters'),
  })
}

export function usePublicUser(userId: number) {
  return useQuery({
    queryKey: queryKeys.publicUser(userId),
    queryFn: () => api.get<PublicUser>(`/users/${userId}`),
    enabled: Number.isInteger(userId) && userId > 0,
  })
}
