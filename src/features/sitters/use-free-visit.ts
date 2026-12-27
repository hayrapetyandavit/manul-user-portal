import { useMemo, useState } from 'react'
import { addMonths, startOfWeek } from 'date-fns'
import { splitRange, usePublicAvailability } from '@/features/availability/api'
import {
  addToDay,
  at,
  dayVisit,
  daysBetween,
  isFree,
  MAX_NIGHTS,
  nightChoices,
  startTimes,
  stayVisit,
  toDay,
  type Visit,
} from '@/features/availability/free-times'
import type { SitterService } from '@/shared/types/api'
import { DEFAULT_DROP_OFF, type VisitChoice } from './visit-choice'

/** Five whole weeks at a time, starting with this one. A month would show little on its last days. */
export const PAGE_DAYS = 35

export type FreeVisit = {
  query: ReturnType<typeof usePublicAvailability>
  /** The weeks on screen. */
  days: { day: string; open: boolean }[]
  today: string
  page: number
  lastPage: number
  setPage: (page: number) => void
  day: string
  times: string[]
  nights: number[]
  /** How long a stay from another day on screen can last. */
  nightsFrom: (day: string) => number[]
  minutes: number
  dropOff: string
  /** What is picked, once it is complete and free. */
  visit: Visit | null
}

/** Turns the choice in the address into a visit this sitter can take. */
export function useFreeVisit(sitterProfileId: number | undefined, service: SitterService | undefined, choice: VisitChoice): FreeVisit {
  const [openedAt] = useState(() => new Date())
  const today = toDay(openedAt)
  const firstDay = toDay(startOfWeek(openedAt, { weekStartsOn: 1 }))
  const pageOf = (day: string) => Math.floor(daysBetween(firstDay, day) / PAGE_DAYS)
  const pageStart = (page: number) => addToDay(firstDay, page * PAGE_DAYS)

  const lastPage = pageOf(toDay(addMonths(openedAt, 6)))
  const hasDate = choice.date >= today && pageOf(choice.date) <= lastPage
  const chosenPage = hasDate ? pageOf(choice.date) : 0
  const [page, setPage] = useState(chosenPage)

  const rangesFor = (start: string) => {
    const from = at(start, '00:00')
    // A stay from the last day still needs its nights, and the hours of its pick-up day.
    const to = at(addToDay(start, PAGE_DAYS + MAX_NIGHTS + 1), '00:00')
    return to ? splitRange(from && from > openedAt ? from : openedAt, to) : []
  }
  const request = { sitterProfileId, sitterServiceId: service?.id }
  const query = usePublicAvailability({ ...request, ranges: rangesFor(pageStart(page)) })
  // The picked day keeps its price and times while other weeks are on screen.
  const chosen = usePublicAvailability({ ...request, ranges: rangesFor(pageStart(chosenPage)) }).intervals

  const overnight = Boolean(service?.serviceType.overnight)
  const minutes = service?.durationMin ?? choice.length
  const dropOff = choice.time || DEFAULT_DROP_OFF
  const { pickup } = choice

  const start = pageStart(page)
  const shown = query.intervals
  const days = useMemo(
    () =>
      Array.from({ length: PAGE_DAYS }, (_, index) => {
        const day = addToDay(start, index)
        const free = overnight
          ? nightChoices(shown ?? [], day, dropOff, pickup, openedAt)
          : startTimes(shown ?? [], day, minutes, openedAt)
        return { day, open: free.length > 0 }
      }),
    [dropOff, minutes, openedAt, overnight, pickup, shown, start],
  )

  const day = hasDate ? choice.date : (days.find((item) => item.open)?.day ?? today)
  const times = overnight ? [] : startTimes(chosen ?? [], day, minutes, openedAt)
  const nights = overnight ? nightChoices(chosen ?? [], day, dropOff, pickup, openedAt) : []

  const picked = overnight ? stayVisit(day, dropOff, choice.nights, pickup) : dayVisit(day, choice.time, minutes)
  const visit = picked && picked.start > new Date() && isFree(chosen ?? [], picked) ? picked : null
  const nightsFrom = (from: string) => nightChoices(shown ?? [], from, dropOff, pickup, openedAt)
  return { query, days, today, page, lastPage, setPage, day, times, nights, nightsFrom, minutes, dropOff, visit }
}
