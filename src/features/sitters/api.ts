import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api } from '@/shared/api/http'
import { queryKeys } from '@/shared/api/query-keys'
import type { PublicUser, SitterListing, SitterSearch } from '@/shared/types/api'

export function useSitters(search: SitterSearch, enabled = true) {
  return useQuery({
    queryKey: queryKeys.sitterSearch(search),
    queryFn: () => {
      const params = new URLSearchParams(search)
      return api.get<SitterListing[]>(params.size > 0 ? `/sitters?${params}` : '/sitters')
    },
    placeholderData: keepPreviousData,
    enabled,
  })
}

export function usePublicUser(userId: number) {
  return useQuery({
    queryKey: queryKeys.publicUser(userId),
    queryFn: () => api.get<PublicUser>(`/users/${userId}`),
    enabled: Number.isInteger(userId) && userId > 0,
  })
}
