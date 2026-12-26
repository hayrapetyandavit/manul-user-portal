import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/shared/api/http'
import { queryKeys } from '@/shared/api/query-keys'
import { photoForm } from '@/shared/lib/shrink-photo'
import type { CreatePetInput, Pet, PhotoRef, UpdatePetInput } from '@/shared/types/api'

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

/** The pet's photo shows up in the account, on its own page and in every booking. */
function usePetPhotoRefresh(id: number) {
  const queryClient = useQueryClient()
  return () =>
    Promise.all(
      [queryKeys.me, queryKeys.pet(id), queryKeys.bookings].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
    )
}

export function useSetPetPhoto(id: number) {
  return useMutation({
    mutationFn: async (file: File) => api.put<PhotoRef>(`/pets/${id}/photo`, await photoForm(file)),
    onSuccess: usePetPhotoRefresh(id),
  })
}

export function useRemovePetPhoto(id: number) {
  return useMutation({
    mutationFn: () => api.delete(`/pets/${id}/photo`),
    onSuccess: usePetPhotoRefresh(id),
  })
}
