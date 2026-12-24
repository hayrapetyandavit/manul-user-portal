import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/shared/api/http'
import { queryKeys } from '@/shared/api/query-keys'
import type { CreatePetInput, Pet, UpdatePetInput } from '@/shared/types/api'

export function usePet(id: number) {
  return useQuery({
    queryKey: queryKeys.pet(id),
    queryFn: () => api.get<Pet>(`/pets/${id}`),
    enabled: Number.isInteger(id) && id > 0,
  })
}

export function useCreatePet() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreatePetInput) => api.post<Pet>('/pets', input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.me })
    },
  })
}

export function useUpdatePet(id: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdatePetInput) => api.patch<Pet>(`/pets/${id}`, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.me })
      void queryClient.invalidateQueries({ queryKey: queryKeys.pet(id) })
    },
  })
}

export function useDeletePet() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.delete<Pet>(`/pets/${id}`),
    onSuccess: (_data, id) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.me })
      void queryClient.removeQueries({ queryKey: queryKeys.pet(id) })
    },
  })
}
