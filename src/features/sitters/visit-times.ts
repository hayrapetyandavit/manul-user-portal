import type { VisitTimes } from '@/shared/types/api'

/** Mirrors the API's limits for a visit. Values come from datetime-local inputs. */
export function readVisitTimes(startValue: string, endValue: string, now = new Date()) {
  const result = (visit: VisitTimes | null, error?: string) => ({ visit, error })
  if (!startValue || !endValue) return result(null)

  const start = new Date(startValue)
  const end = new Date(endValue)
  const latestStart = new Date(now)
  latestStart.setMonth(latestStart.getMonth() + 6)
  const latestEnd = new Date(start)
  latestEnd.setDate(latestEnd.getDate() + 7)

  if (start < now) return result(null, 'Choose a start in the future')
  if (start > latestStart) return result(null, 'Choose a start within six months')
  if (end <= start) return result(null, 'The end must be after the start')
  if (end > latestEnd) return result(null, 'A visit can last at most 7 days')
  return result({ startTime: start.toISOString(), endTime: end.toISOString() })
}
