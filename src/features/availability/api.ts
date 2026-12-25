import { useQuery } from '@tanstack/react-query'
import { api } from '@/shared/api/http'
import { queryKeys } from '@/shared/api/query-keys'
import type { PublicAvailability } from '@/shared/types/api'

type AvailabilityRequest = {
  sitterProfileId: number | undefined
  sitterServiceId: number | undefined
  /** Null skips the request. */
  range: { from: string; to: string } | null
}

export function usePublicAvailability({ sitterProfileId, sitterServiceId, range }: AvailabilityRequest) {
  const from = range?.from ?? ''
  const to = range?.to ?? ''
  return useQuery({
    queryKey: queryKeys.publicAvailability(sitterProfileId ?? 0, sitterServiceId ?? 0, from, to),
    queryFn: () => {
      const params = new URLSearchParams({ from, to, sitterServiceId: String(sitterServiceId) })
      return api.get<PublicAvailability>(`/sitters/${sitterProfileId}/availability?${params}`)
    },
    enabled: Boolean(sitterProfileId && sitterServiceId && range),
  })
}

/** The API allows 31 calendar days. One day less stays valid across a clock change in the server’s zone. */
const HORIZON_DAYS = 30

export function horizonRange(from = new Date()) {
  const to = new Date(from)
  to.setUTCDate(to.getUTCDate() + HORIZON_DAYS)
  return { from: from.toISOString(), to: to.toISOString() }
}
