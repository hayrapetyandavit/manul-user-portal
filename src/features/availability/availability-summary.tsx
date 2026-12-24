import { useState } from 'react'
import { formatDate, formatTimeRange } from '@/shared/lib/format'
import { deviceTimeZone } from '@/shared/lib/time-zone'
import type { PublicAvailability } from '@/shared/types/api'
import { Button, Text } from '@/shared/ui'
import styles from './availability.module.css'

type AvailabilitySummaryProps = {
  availability: PublicAvailability
  compact?: boolean
}

export function AvailabilitySummary({ availability, compact = false }: AvailabilitySummaryProps) {
  const [expanded, setExpanded] = useState(false)
  const { intervals } = availability
  const limit = compact ? 4 : 8
  const visible = expanded ? intervals : intervals.slice(0, limit)

  if (intervals.length === 0) {
    return (
      <Text size="sm" tone="secondary">
        No free time in the next 30 days.
      </Text>
    )
  }

  return (
    <div className={styles.summary}>
      <Text size="sm" weight="semibold">
        Free times
      </Text>
      <ul className={styles.freeTimes}>
        {visible.map((item) => (
          <li key={item.startTime}>
            <Text as="span" size="sm">
              {formatDate(item.startTime, 'EEE')}, {formatTimeRange(item.startTime, item.endTime)}
            </Text>
          </li>
        ))}
      </ul>
      {intervals.length > limit ? (
        <div>
          <Button type="button" size="sm" variant="ghost" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
            {expanded ? 'Show fewer' : `Show all ${intervals.length}`}
          </Button>
        </div>
      ) : null}
      <Text size="xs" tone="muted">
        Next 30 days, in your time ({deviceTimeZone()}).
        {availability.timezone !== deviceTimeZone() ? ` The sitter is in ${availability.timezone}.` : ''}
      </Text>
    </div>
  )
}
