import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/shared/api/http'
import { queryKeys } from '@/shared/api/query-keys'
import type { CreateServiceTypeInput, ServiceType, UpdateServiceTypeInput } from '@/shared/types/api'

/** Active types only, in display order. */
export function useServiceTypes() {
  return useQuery({
    queryKey: queryKeys.serviceTypes,
    queryFn: () => api.get<ServiceType[]>('/service-types'),
  })
}

/** Admin only. Includes inactive types. */
export function useAllServiceTypes() {
  return useQuery({
    queryKey: queryKeys.allServiceTypes,
    queryFn: () => api.get<ServiceType[]>('/service-types/all'),
  })
}

function useRefreshServiceTypes() {
  const queryClient = useQueryClient()
  // Services and bookings carry their type, and inactive types are left out of public ones.
  return () => {
    for (const queryKey of [
      queryKeys.serviceTypes,
      queryKeys.sitters,
      queryKeys.sitterServices,
      queryKeys.sitterProfile,
      queryKeys.publicUsers,
      queryKeys.bookings,
      queryKeys.me,
    ]) {
      void queryClient.invalidateQueries({ queryKey })
    }
  }
}

export function useCreateServiceType() {
  const refresh = useRefreshServiceTypes()
  return useMutation({
    mutationFn: (input: CreateServiceTypeInput) => api.post<ServiceType>('/service-types', input),
    onSuccess: refresh,
  })
}

export function useUpdateServiceType() {
  const refresh = useRefreshServiceTypes()
  return useMutation({
    mutationFn: ({ code, input }: { code: string; input: UpdateServiceTypeInput }) =>
      api.patch<ServiceType>(`/service-types/${code}`, input),
    onSuccess: refresh,
  })
}
