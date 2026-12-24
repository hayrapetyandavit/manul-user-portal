import { useQuery } from '@tanstack/react-query'
import { api } from '@/shared/api/http'
import { queryKeys } from '@/shared/api/query-keys'
import type { PublicAvailability } from '@/shared/types/api'

export function usePublicAvailability(sitterProfileId: number | undefined, from: string, to: string) {
  return useQuery({
    queryKey: queryKeys.publicAvailability(sitterProfileId ?? 0, from, to),
    queryFn: () =>
      api.get<PublicAvailability>(
        `/sitters/${sitterProfileId}/availability?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
      ),
    enabled: sitterProfileId != null && sitterProfileId > 0 && Boolean(from) && Boolean(to),
  })
}

export function horizonRange(now = new Date()) {
  const from = new Date(now)
  const to = new Date(now)
  to.setUTCDate(to.getUTCDate() + 31)
  return { from: from.toISOString(), to: to.toISOString() }
}
