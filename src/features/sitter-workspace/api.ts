import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/shared/api/http'
import { queryKeys } from '@/shared/api/query-keys'
import { photoForm } from '@/shared/lib/shrink-photo'
import type {
  CreateDateOverrideInput,
  CreateSitterProfileInput,
  CreateSitterServiceInput,
  DateOverride,
  PhotoRef,
  SitterProfile,
  SitterService,
  UpdateSitterProfileInput,
  UpdateSitterServiceInput,
  WeeklyHours,
  WeeklyWindow,
} from '@/shared/types/api'

function refreshSitter(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: queryKeys.me })
  void queryClient.invalidateQueries({ queryKey: queryKeys.sitterProfile })
  void queryClient.invalidateQueries({ queryKey: queryKeys.sitterServices })
  void queryClient.invalidateQueries({ queryKey: queryKeys.sitters })
  // Weekly hours carry the profile's timezone, and free times depend on the service.
  void queryClient.invalidateQueries({ queryKey: queryKeys.availability })
}

function refreshAvailability(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: queryKeys.availability })
}

export function useSitterProfile() {
  return useQuery({
    queryKey: queryKeys.sitterProfile,
    queryFn: () => api.get<SitterProfile>('/sitters/profile'),
  })
}

export function useSitterServices() {
  return useQuery({
    queryKey: queryKeys.sitterServices,
    queryFn: () => api.get<SitterService[]>('/sitters/services'),
  })
}

export function useSitterService(id: number | null) {
  return useQuery({
    queryKey: queryKeys.sitterService(id ?? 0),
    queryFn: () => api.get<SitterService>(`/sitters/services/${id}`),
    enabled: id != null,
  })
}

export function useCreateSitterProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateSitterProfileInput) => api.post<SitterProfile>('/sitters/profile', input),
    onSuccess: () => refreshSitter(queryClient),
  })
}

export function useUpdateSitterProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateSitterProfileInput) => api.patch<SitterProfile>('/sitters/profile', input),
    onSuccess: () => refreshSitter(queryClient),
  })
}

export function useAddSitterPhoto() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (file: File) => api.post<PhotoRef>('/sitters/profile/photos', await photoForm(file)),
    onSuccess: () => refreshSitter(queryClient),
  })
}

export function useDeleteSitterPhoto() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/sitters/profile/photos/${id}`),
    onSuccess: () => refreshSitter(queryClient),
  })
}

export function useDeleteSitterProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api.delete('/sitters/profile'),
    onSuccess: () => refreshSitter(queryClient),
  })
}

export function useCreateSitterService() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateSitterServiceInput) => api.post<SitterService>('/sitters/services', input),
    onSuccess: () => refreshSitter(queryClient),
  })
}

export function useUpdateSitterService() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: UpdateSitterServiceInput }) =>
      api.patch<SitterService>(`/sitters/services/${id}`, input),
    onSuccess: () => refreshSitter(queryClient),
  })
}

export function useDeleteSitterService() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.delete(`/sitters/services/${id}`),
    onSuccess: () => refreshSitter(queryClient),
  })
}

export function useWeeklyHours() {
  return useQuery({
    queryKey: queryKeys.weeklyHours,
    queryFn: () => api.get<WeeklyHours>('/sitters/availability/weekly-hours'),
  })
}

export function useSetWeeklyHours() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (windows: WeeklyWindow[]) =>
      api.put<WeeklyHours>('/sitters/availability/weekly-hours', { windows }),
    onSuccess: (saved) => {
      queryClient.setQueryData(queryKeys.weeklyHours, saved)
      refreshAvailability(queryClient)
    },
  })
}

export function useDateOverrides() {
  return useQuery({
    queryKey: queryKeys.dateOverrides,
    queryFn: () => api.get<DateOverride[]>('/sitters/availability/overrides'),
  })
}

export function useCreateDateOverride() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateDateOverrideInput) =>
      api.post<DateOverride>('/sitters/availability/overrides', input),
    onSuccess: () => refreshAvailability(queryClient),
  })
}

export function useDeleteDateOverride() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.delete(`/sitters/availability/overrides/${id}`),
    onSuccess: () => refreshAvailability(queryClient),
  })
}
