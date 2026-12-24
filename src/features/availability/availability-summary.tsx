import { formatTimeRange } from '@/shared/lib/format'
import type { PublicAvailability } from '@/shared/types/api'
import { Badge, Text } from '@/shared/ui'
import { closedWeekdayNames } from './coverage'
import { formatClockRange, tryUtcDaysToLocal, WEEKDAY_NAMES, weekdayName } from './hours'
import styles from './availability.module.css'
import { WeekCalendar } from './week-calendar'

type AvailabilitySummaryProps = {
  availability: PublicAvailability
  compact?: boolean
}

export function AvailabilitySummary({ availability, compact = false }: AvailabilitySummaryProps) {
  const { overrides, busy } = availability
  const weeklyHours = availability.weeklyHours.length > 0 ? tryUtcDaysToLocal(availability.weeklyHours) : []
  const unrestricted = availability.weeklyHours.length === 0
  const blocks = overrides.filter((item) => !item.isAvailable)
  const openings = overrides.filter((item) => item.isAvailable)
  const closed = !weeklyHours || unrestricted ? [] : closedWeekdayNames(weeklyHours, WEEKDAY_NAMES)

  return (
    <div className={styles.summary}>
      {weeklyHours == null ? (
        <Text size="sm" tone="secondary">
          These hours don’t fit a single window in your device timezone.
        </Text>
      ) : !compact ? (
        <WeekCalendar weeklyHours={weeklyHours} unrestricted={unrestricted} />
      ) : unrestricted ? (
        <Text size="sm" tone="secondary">
          No weekly hours are set, so requests are accepted at any time except blocked dates.
        </Text>
      ) : (
        <Text size="sm">
          {weeklyHours.map((day) => `${weekdayName(day.weekday).slice(0, 3)} ${formatClockRange(day.start, day.end)}`).join(' · ')}
          {closed.length > 0 ? `. Closed ${closed.join(', ')}.` : '.'}
        </Text>
      )}
      {blocks.length > 0 || openings.length > 0 ? (
        <div className={styles.exceptionList}>
          {blocks.slice(0, compact ? 2 : blocks.length).map((item) => (
            <div key={`${item.startTime}-${item.endTime}-block`} className={styles.exception}>
              <Badge tone="error">Blocked</Badge>
              <Text size="sm">{formatTimeRange(item.startTime, item.endTime)}</Text>
            </div>
          ))}
          {openings.slice(0, compact ? 2 : openings.length).map((item) => (
            <div key={`${item.startTime}-${item.endTime}-open`} className={styles.exception}>
              <Badge tone="success">Extra hours</Badge>
              <Text size="sm">{formatTimeRange(item.startTime, item.endTime)}</Text>
            </div>
          ))}
          {compact && blocks.length + openings.length > 2 ? (
            <Text size="xs" tone="muted">
              More date changes are on this sitter’s profile.
            </Text>
          ) : null}
        </div>
      ) : null}
      {!compact && busy.length > 0 ? (
        <div className={styles.exceptionList}>
          <Text size="sm" weight="semibold">
            Already booked
          </Text>
          {busy.map((item) => (
            <Text key={`${item.startTime}-${item.endTime}`} size="sm" tone="secondary">
              {formatTimeRange(item.startTime, item.endTime)}
            </Text>
          ))}
        </div>
      ) : null}
      {compact && busy.length > 0 ? (
        <Text size="xs" tone="muted">
          Some times in this window are already booked. The form checks the range you pick.
        </Text>
      ) : null}
    </div>
  )
}
