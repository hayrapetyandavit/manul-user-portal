import { useMemo, useState } from 'react'
import { horizonRange, usePublicAvailability } from '@/features/availability/api'
import {
  addToDay,
  at,
  dayVisit,
  isFree,
  nightChoices,
  startTimes,
  stayVisit,
  toDay,
  type Visit,
} from '@/features/availability/free-times'
import type { SitterService } from '@/shared/types/api'
import { DEFAULT_DROP_OFF, type VisitChoice } from './visit-choice'

/** Free times cover 30 days, so a stay from the last day here still fits its seven nights. */
const STRIP_DAYS = 21

export type FreeVisit = {
  query: ReturnType<typeof usePublicAvailability>
  days: { day: string; open: boolean }[]
  day: string
  times: string[]
  nights: number[]
  minutes: number
  dropOff: string
  /** What is picked, once it is complete and free. */
  visit: Visit | null
}

/** Turns the choice in the address into a visit this sitter can take. */
export function useFreeVisit(sitterProfileId: number | undefined, service: SitterService | undefined, choice: VisitChoice): FreeVisit {
  const [openedAt] = useState(() => new Date())
  const today = toDay(openedAt)
  // A day further ahead moves the strip there. The API only takes so many days at once.
  const first = choice.date >= addToDay(today, STRIP_DAYS) ? choice.date : today
  const range = useMemo(() => horizonRange(first === today ? openedAt : (at(first, '00:00') ?? openedAt)), [first, openedAt, today])
  const query = usePublicAvailability({ sitterProfileId, sitterServiceId: service?.id, range })

  const intervals = query.data?.intervals
  const overnight = Boolean(service?.serviceType.overnight)
  const minutes = service?.durationMin ?? choice.length
  const dropOff = choice.time || DEFAULT_DROP_OFF
  const { pickup } = choice

  const days = useMemo(
    () =>
      Array.from({ length: STRIP_DAYS }, (_, index) => {
        const day = addToDay(first, index)
        const free = overnight
          ? nightChoices(intervals ?? [], day, dropOff, pickup, openedAt)
          : startTimes(intervals ?? [], day, minutes, openedAt)
        return { day, open: free.length > 0 }
      }),
    [dropOff, first, intervals, minutes, openedAt, overnight, pickup],
  )
  const day = choice.date >= first ? choice.date : (days.find((item) => item.open)?.day ?? first)
  const times = overnight ? [] : startTimes(intervals ?? [], day, minutes, openedAt)
  const nights = overnight ? nightChoices(intervals ?? [], day, dropOff, pickup, openedAt) : []

  const picked = overnight ? stayVisit(day, dropOff, choice.nights, pickup) : dayVisit(day, choice.time, minutes)
  const visit = picked && picked.start > new Date() && isFree(intervals ?? [], picked) ? picked : null
  return { query, days, day, times, nights, minutes, dropOff, visit }
}
