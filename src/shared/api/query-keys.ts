import type { SitterSearch } from '@/shared/types/api'

export const queryKeys = {
  me: ['me'] as const,
  pet: (id: number) => ['pets', id] as const,
  serviceTypes: ['service-types'] as const,
  allServiceTypes: ['service-types', 'all'] as const,
  sitters: ['sitters'] as const,
  sitterSearch: (search: SitterSearch) => ['sitters', search] as const,
  sitterProfile: ['sitter-profile'] as const,
  sitterServices: ['sitter-services'] as const,
  sitterService: (id: number) => ['sitter-services', id] as const,
  availability: ['sitter-availability'] as const,
  weeklyHours: ['sitter-availability', 'weekly-hours'] as const,
  dateOverrides: ['sitter-availability', 'overrides'] as const,
  publicAvailability: (sitterProfileId: number, sitterServiceId: number, from: string, to: string) =>
    ['sitter-availability', 'public', sitterProfileId, sitterServiceId, from, to] as const,
  sitter: (userId: number) => ['sitters', 'one', userId] as const,
  bookings: ['bookings'] as const,
  reviews: (userId: number) => ['reviews', userId] as const,
  allReviews: (userId: number) => ['reviews', userId, 'all'] as const,
}
