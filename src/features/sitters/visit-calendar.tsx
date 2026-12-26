import { format } from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { addToDay, at } from '@/features/availability/free-times'
import { cx } from '@/shared/lib/cx'
import { dayLabel } from '@/shared/lib/format'
import { IconButton } from '@/shared/ui'
import type { FreeVisit } from './use-free-visit'
import styles from './visit-calendar.module.css'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function monthsLabel(first: Date, last: Date) {
  if (format(first, 'yyyy-MM') === format(last, 'yyyy-MM')) return format(first, 'MMMM yyyy')
  const sameYear = first.getFullYear() === last.getFullYear()
  return `${format(first, sameYear ? 'MMMM' : 'MMM yyyy')} to ${format(last, sameYear ? 'MMMM yyyy' : 'MMM yyyy')}`
}

type VisitCalendarProps = {
  label: string
  free: FreeVisit
  /** Nights of the chosen stay. Null when the visit is a single day. */
  stayNights: number | null
  /** Days that can't start a visit but can still be picked, such as a pick-up day. */
  alsoOpen: string[]
  onPick: (day: string) => void
}

export function VisitCalendar({ label, free, stayNights, alsoOpen, onPick }: VisitCalendarProps) {
  const { days, day, today, page, lastPage, setPage } = free
  const end = stayNights ? addToDay(day, stayNights) : day
  const date = (value: string) => at(value, '12:00') ?? new Date()
  const firstShown = days[0]!.day < today ? today : days[0]!.day

  return (
    <div role="group" aria-label={label}>
      <div className={styles.header}>
        <span className={styles.months} aria-live="polite">
          {monthsLabel(date(firstShown), date(days.at(-1)!.day))}
        </span>
        <IconButton label="Earlier weeks" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>
          <ChevronLeft size={20} />
        </IconButton>
        <IconButton label="Later weeks" size="sm" disabled={page >= lastPage} onClick={() => setPage(page + 1)}>
          <ChevronRight size={20} />
        </IconButton>
      </div>
      <div className={styles.grid} aria-hidden="true">
        {WEEKDAYS.map((name) => (
          <span key={name} className={styles.weekday}>
            {name}
          </span>
        ))}
      </div>
      <div className={styles.grid}>
        {days.map((item) => {
          if (item.day < today) return <span key={item.day} aria-hidden="true" />
          const chosen = item.day === day || item.day === end
          const pickable = item.open || alsoOpen.includes(item.day)
          const value = date(item.day)
          const firstOfMonth = value.getDate() === 1
          return (
            <button
              key={item.day}
              type="button"
              className={cx(
                styles.day,
                chosen && styles.chosen,
                item.day > day && item.day < end && styles.between,
                end !== day && item.day === day && styles.start,
                end !== day && item.day === end && styles.end,
              )}
              disabled={!pickable}
              aria-pressed={chosen}
              aria-label={`${dayLabel(value)}${pickable || chosen ? '' : ', not free'}`}
              onClick={() => onPick(item.day)}
            >
              {firstOfMonth ? <span className={styles.month}>{format(value, 'MMM')}</span> : null}
              {value.getDate()}
            </button>
          )
        })}
      </div>
    </div>
  )
}
