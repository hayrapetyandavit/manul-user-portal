import type { WeeklyHoursDay } from '@/shared/types/api'
import { Text } from '@/shared/ui'
import { deviceZoneLabel, formatClock } from './hours'
import styles from './availability.module.css'

const WEEKDAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

type WeekCalendarProps = {
  weeklyHours: WeeklyHoursDay[]
  unrestricted: boolean
}

function todayWeekday() {
  const day = new Date().getDay()
  return day === 0 ? 7 : day
}

export function WeekCalendar({ weeklyHours, unrestricted }: WeekCalendarProps) {
  const today = todayWeekday()

  return (
    <div className={styles.calendar}>
      <div className={styles.week} role="grid" aria-label="Weekly hours">
        {WEEKDAY_SHORT.map((label, index) => {
          const weekday = index + 1
          const hours = weeklyHours.find((item) => item.weekday === weekday)
          const closed = !unrestricted && !hours
          const status = unrestricted ? 'Any time' : hours ? `${formatClock(hours.start, true)} – ${formatClock(hours.end, true)}` : 'Closed'

          return (
            <div
              key={label}
              className={styles.cell}
              role="gridcell"
              aria-label={`${label}. ${status}`}
              aria-current={weekday === today ? 'date' : undefined}
              data-today={weekday === today || undefined}
              data-closed={closed || undefined}
            >
              <Text as="span" size="xs" tone={weekday === today ? 'primary' : 'muted'} weight="semibold">
                {label}
              </Text>
              {hours ? (
                <span className={styles.hours}>
                  <span>{formatClock(hours.start, true)}</span>
                  <span>{formatClock(hours.end, true)}</span>
                </span>
              ) : (
                <Text as="span" size="xs" tone="secondary">
                  {unrestricted ? 'Any time' : 'Closed'}
                </Text>
              )}
            </div>
          )
        })}
      </div>
      <Text size="xs" tone="muted">
        {deviceZoneLabel()}. These hours repeat every week.
      </Text>
    </div>
  )
}
