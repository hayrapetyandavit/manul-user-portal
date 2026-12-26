import { Link } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import { formatClock, weekdayName } from '@/features/availability/hours'
import type { WeeklyWindow } from '@/shared/types/api'
import { Card, Section, Skeleton, Text } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useWeeklyHours } from './api'

/** Joins neighbouring days that share the same hours: 'Monday to Friday'. */
function groupDays(windows: WeeklyWindow[]) {
  const groups: { first: number; last: number; hours: string }[] = []
  for (let weekday = 1; weekday <= 7; weekday++) {
    const hours = windows
      .filter((window) => window.weekday === weekday)
      .sort((a, b) => a.startMinute - b.startMinute)
      .map((window) => `${formatClock(window.startMinute)} to ${formatClock(window.endMinute)}`)
      .join(', ')
    if (!hours) continue
    const previous = groups.at(-1)
    if (previous && previous.last === weekday - 1 && previous.hours === hours) previous.last = weekday
    else groups.push({ first: weekday, last: weekday, hours })
  }
  return groups
}

export function OpenHoursSummary() {
  const query = useWeeklyHours()
  if (query.isError) return null

  const groups = groupDays(query.data?.windows ?? [])
  return (
    <Section title="Open hours">
      {query.isLoading ? (
        <Skeleton height="5rem" />
      ) : (
        <Card className={layout.tight}>
          {groups.length === 0 ? (
            <Text>Open at any time, except dates you block.</Text>
          ) : (
            groups.map((group) => (
              <div key={group.first}>
                <Text weight="semibold">
                  {group.first === group.last
                    ? weekdayName(group.first)
                    : `${weekdayName(group.first)} to ${weekdayName(group.last)}`}
                </Text>
                <Text size="sm" tone="secondary">
                  {group.hours}
                </Text>
              </div>
            ))
          )}
          <Text size="sm" weight="semibold">
            <Link to={paths.sitterAvailability}>Block a day or change hours</Link>
          </Text>
        </Card>
      )}
    </Section>
  )
}
