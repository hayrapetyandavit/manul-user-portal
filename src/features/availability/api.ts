import { useQueries } from '@tanstack/react-query'
import { api } from '@/shared/api/http'
import { queryKeys } from '@/shared/api/query-keys'
import type { PublicAvailability } from '@/shared/types/api'
import { joinIntervals } from './free-times'

/** The API allows 31 calendar days. One day less stays valid across a clock change in the server’s zone. */
const MAX_DAYS = 30

type Range = { from: string; to: string }

/** Cuts a long range into parts the API accepts. */
export function splitRange(from: Date, to: Date): Range[] {
  const ranges: Range[] = []
  let start = from
  while (start < to) {
    const next = new Date(start)
    next.setUTCDate(next.getUTCDate() + MAX_DAYS)
    const end = next < to ? next : to
    ranges.push({ from: start.toISOString(), to: end.toISOString() })
    start = end
  }
  return ranges
}

type AvailabilityRequest = {
  sitterProfileId: number | undefined
  sitterServiceId: number | undefined
  ranges: Range[]
}

export function usePublicAvailability({ sitterProfileId, sitterServiceId, ranges }: AvailabilityRequest) {
  return useQueries({
    queries: ranges.map(({ from, to }) => ({
      queryKey: queryKeys.publicAvailability(sitterProfileId ?? 0, sitterServiceId ?? 0, from, to),
      queryFn: () => {
        const params = new URLSearchParams({ from, to, sitterServiceId: String(sitterServiceId) })
        return api.get<PublicAvailability>(`/sitters/${sitterProfileId}/availability?${params}`)
      },
      enabled: Boolean(sitterProfileId && sitterServiceId),
    })),
    combine: (queries) => ({
      isLoading: queries.some((query) => query.isLoading),
      isError: queries.some((query) => query.isError),
      timezone: queries[0]?.data?.timezone,
      intervals: queries.every((query) => query.data)
        ? joinIntervals(queries.flatMap((query) => query.data?.intervals ?? []))
        : undefined,
      refetch: () => queries.forEach((query) => void query.refetch()),
    }),
  })
}
