export const queryKeys = {
  me: ['me'] as const,
  pet: (id: number) => ['pets', id] as const,
  sitters: ['sitters'] as const,
  sitterProfile: ['sitter-profile'] as const,
  sitterServices: ['sitter-services'] as const,
  sitterService: (id: number) => ['sitter-services', id] as const,
  weeklyHours: ['sitter-availability', 'weekly-hours'] as const,
  dateOverrides: ['sitter-availability', 'overrides'] as const,
  publicAvailability: (sitterProfileId: number, from: string, to: string) =>
    ['sitter-availability', 'public', sitterProfileId, from, to] as const,
  publicUser: (id: number) => ['users', id] as const,
  bookings: ['bookings'] as const,
  reviews: (userId: number) => ['reviews', userId] as const,
}
