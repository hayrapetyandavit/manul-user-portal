import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import {
  formatClock,
  formatMinutes,
  MINUTES_PER_DAY,
  parseTimeToMinutes,
  weekdayName,
  weekError,
  weekFromWindows,
  windowsFromWeek,
  type ClockWindow,
  type DayHours,
} from '@/features/availability/hours'
import styles from '@/features/availability/availability.module.css'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { ApiError } from '@/shared/api/http'
import { visitLabel } from '@/shared/lib/format'
import { deviceTimeZone } from '@/shared/lib/time-zone'
import type { WeeklyWindow } from '@/shared/types/api'
import {
  Alert,
  BackLink,
  Badge,
  Button,
  Card,
  Checkbox,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Heading,
  IconButton,
  Input,
  PageHeader,
  Section,
  Skeleton,
  Switch,
  Text,
  useToast,
} from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useDateOverrides, useDeleteDateOverride, useSetWeeklyHours, useWeeklyHours } from './api'
import { OverrideFormDialog } from './override-form'

const LAST_START = MINUTES_PER_DAY - 60

function nextWindow(windows: ClockWindow[]): ClockWindow | null {
  if (windows.length === 0) return { start: '09:00', end: '18:00' }
  const lastEnd = Math.max(...windows.map((window) => parseTimeToMinutes(window.end)))
  if (!(lastEnd < LAST_START)) return null
  const start = lastEnd + 60
  return { start: formatMinutes(start), end: formatMinutes(Math.min(start + 120, MINUTES_PER_DAY)) }
}

/** What is typed so far, even while a time is still empty. */
function windowsLabel(windows: ClockWindow[]) {
  const clock = (time: string) => {
    const minutes = parseTimeToMinutes(time)
    return Number.isNaN(minutes) ? '…' : formatClock(minutes)
  }
  return windows.map((window) => `${clock(window.start)} to ${clock(window.end)}`).join(', ')
}

export function AvailabilityPage() {
  const hoursQuery = useWeeklyHours()
  const overridesQuery = useDateOverrides()
  const saveHours = useSetWeeklyHours()
  const deleteOverride = useDeleteDateOverride()
  const { push } = useToast()
  const [draft, setDraft] = useState<DayHours[] | null>(null)
  const [dayError, setDayError] = useState<string | null>(null)
  const [confirmClear, setConfirmClear] = useState(false)
  const [editingDay, setEditingDay] = useState<number | null>(null)
  const [creating, setCreating] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  useDocumentTitle('Open hours')

  const savedWindows = hoursQuery.data?.windows ?? []
  const week = draft ?? weekFromWindows(savedWindows)
  const timezone = hoursQuery.data?.timezone
  const openCount = week.filter((day) => day.windows.length > 0).length

  function setDay(weekday: number, windows: ClockWindow[]) {
    setDayError(null)
    setDraft(week.map((day) => (day.weekday === weekday ? { ...day, windows } : day)))
  }

  function setWindow(day: DayHours, index: number, patch: Partial<ClockWindow>) {
    setDay(
      day.weekday,
      day.windows.map((window, position) => (position === index ? { ...window, ...patch } : window)),
    )
  }

  async function save(windows: WeeklyWindow[]) {
    try {
      await saveHours.mutateAsync(windows)
      setDraft(null)
      setEditingDay(null)
      push({ title: windows.length === 0 ? 'Weekly hours cleared' : 'Weekly hours saved' })
    } catch (error) {
      push({
        title: 'Couldn’t save weekly hours',
        description: error instanceof ApiError ? error.message : undefined,
        tone: 'error',
      })
    }
  }

  function requestSave() {
    const problem = weekError(week)
    if (problem) {
      setDayError(problem)
      return
    }
    const windows = windowsFromWeek(week)
    if (windows.length === 0 && savedWindows.length > 0) {
      setConfirmClear(true)
      return
    }
    void save(windows)
  }

  const overrides = overridesQuery.data ?? []

  return (
    <div className={`${layout.stack} ${layout.narrow}`}>
      <BackLink to={paths.sitterCalendar}>Calendar</BackLink>
      <PageHeader
        title="Open hours"
        description="Leave every day off to accept requests at any time. Saving one day closes the days you leave off."
      />
      {hoursQuery.isLoading ? (
        <Skeleton height="16rem" />
      ) : hoursQuery.isError ? (
        <ErrorState message="We couldn’t load your weekly hours." onRetry={() => void hoursQuery.refetch()} />
      ) : (
        <Card>
          <div className={layout.stack}>
            <div className={styles.toolbar}>
              <div>
                <Heading level={2}>Weekly hours</Heading>
                <Text size="sm" tone="secondary">
                  In {timezone}. <Link to={paths.sitterProfile}>Change timezone</Link>
                </Text>
              </div>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setDayError(null)
                  setDraft(
                    week.map((day) =>
                      day.weekday <= 5 ? { ...day, windows: [{ start: '09:00', end: '18:00' }] } : day,
                    ),
                  )
                }}
              >
                Weekdays, 9 AM to 6 PM
              </Button>
            </div>
            {openCount === 0 ? (
              <Alert tone="info" title="No restriction yet">
                Saving with every day off lets owners request you at any time, except dates you block.
              </Alert>
            ) : (
              <Alert tone="info" title="Closed days stay closed">
                Overnight stays ignore these hours. Block a night you don’t want with a date change below.
              </Alert>
            )}
            <div>
              {week.map((day) => {
                const name = weekdayName(day.weekday)
                const added = nextWindow(day.windows)
                const editing = editingDay === day.weekday
                return (
                  <div key={day.weekday} className={styles.day}>
                    <div className={styles.dayMain}>
                      <Switch
                        label={name}
                        checked={day.windows.length > 0}
                        onCheckedChange={(open) => {
                          setDay(day.weekday, open && added ? [added] : [])
                          setEditingDay(open ? day.weekday : null)
                        }}
                      />
                      <Text size="sm" tone="secondary">
                        {day.windows.length > 0 ? windowsLabel(day.windows) : 'Closed'}
                      </Text>
                      {day.windows.length > 0 ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          aria-expanded={editing}
                          aria-label={`${editing ? 'Close' : 'Edit'} ${name} hours`}
                          onClick={() => setEditingDay(editing ? null : day.weekday)}
                        >
                          {editing ? 'Done' : 'Edit'}
                        </Button>
                      ) : null}
                    </div>
                    {editing && day.windows.length > 0 ? (
                      <div className={styles.windows}>
                        {day.windows.map((window, index) => (
                          <div key={index} className={styles.times}>
                            <Input
                              className={styles.timeField}
                              type="time"
                              step={60}
                              aria-label={`${name} start ${index + 1}`}
                              value={window.start}
                              onChange={(event) => setWindow(day, index, { start: event.target.value })}
                            />
                            <Text size="sm" tone="muted">
                              to
                            </Text>
                            <Input
                              className={styles.timeField}
                              type="time"
                              step={60}
                              aria-label={`${name} end ${index + 1}`}
                              value={window.end === '24:00' ? '' : window.end}
                              disabled={window.end === '24:00'}
                              onChange={(event) => setWindow(day, index, { end: event.target.value })}
                            />
                            <IconButton
                              size="sm"
                              label={`Remove ${name} hours ${index + 1}`}
                              onClick={() =>
                                setDay(
                                  day.weekday,
                                  day.windows.filter((_, position) => position !== index),
                                )
                              }
                            >
                              <X size={16} />
                            </IconButton>
                            {index === day.windows.length - 1 ? (
                              <div className={styles.midnight}>
                                <Checkbox
                                  label="Ends at midnight"
                                  checked={window.end === '24:00'}
                                  onCheckedChange={(checked) =>
                                    setWindow(day, index, { end: checked ? '24:00' : '23:59' })
                                  }
                                />
                              </div>
                            ) : null}
                          </div>
                        ))}
                        {added ? (
                          <Button
                            size="sm"
                            variant="ghost"
                            icon={<Plus size={16} />}
                            aria-label={`Add more ${name} hours`}
                            onClick={() => setDay(day.weekday, [...day.windows, added])}
                          >
                            Add hours
                          </Button>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                )
              })}
            </div>
            {dayError ? (
              <Text size="sm" tone="error">
                {dayError}
              </Text>
            ) : null}
            <div>
              <Button onClick={requestSave} loading={saveHours.isPending}>
                Save weekly hours
              </Button>
            </div>
          </div>
        </Card>
      )}
      <Section
        title="Date changes"
        action={
          <Button size="sm" icon={<Plus size={16} />} onClick={() => setCreating(true)}>
            Add date
          </Button>
        }
      >
        <Text size="sm" tone="secondary">
          Upcoming blocks and extra openings, in your device time ({deviceTimeZone()}). Past dates drop off on their
          own.
        </Text>
        {overridesQuery.isLoading ? (
          <Skeleton height="6rem" />
        ) : overridesQuery.isError ? (
          <ErrorState message="We couldn’t load date changes." onRetry={() => void overridesQuery.refetch()} />
        ) : overrides.length === 0 ? (
          <EmptyState
            title="No upcoming date changes"
            description="Block a day away, or open hours outside the weekly schedule."
            action={
              <Button onClick={() => setCreating(true)} variant="secondary">
                Add date
              </Button>
            }
          />
        ) : (
          <div className={layout.tight}>
            {overrides.map((override) => (
              <Card key={override.id}>
                <div className={layout.tight}>
                  <div className={layout.between}>
                    <Badge tone={override.type === 'OPEN' ? 'success' : 'error'}>
                      {override.type === 'OPEN' ? 'Extra hours' : 'Blocked'}
                    </Badge>
                    <Button size="sm" variant="ghost" onClick={() => setDeletingId(override.id)}>
                      Delete
                    </Button>
                  </div>
                  <Text weight="bold">{visitLabel(new Date(override.startTime), new Date(override.endTime))}</Text>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Section>
      {creating ? (
        <OverrideFormDialog
          open
          onOpenChange={(open) => {
            if (!open) setCreating(false)
          }}
          onSaved={() => push({ title: 'Date change saved' })}
        />
      ) : null}
      <ConfirmDialog
        open={confirmClear}
        onOpenChange={setConfirmClear}
        title="Clear weekly hours?"
        description="With no weekly hours, owners can request you at any time except dates you block."
        confirmLabel="Clear hours"
        tone="primary"
        loading={saveHours.isPending}
        onConfirm={() => {
          setConfirmClear(false)
          void save([])
        }}
      />
      <ConfirmDialog
        open={deletingId != null}
        onOpenChange={(open) => {
          if (!open) setDeletingId(null)
        }}
        title="Delete this date change?"
        description="The weekly schedule applies again for that time."
        confirmLabel="Delete date"
        loading={deleteOverride.isPending}
        onConfirm={() => {
          if (deletingId == null) return
          deleteOverride.mutate(deletingId, {
            onSuccess: () => {
              push({ title: 'Date change deleted' })
              setDeletingId(null)
            },
            onError: (error) =>
              push({
                title: 'Couldn’t delete date change',
                description: error instanceof ApiError ? error.message : undefined,
                tone: 'error',
              }),
          })
        }}
      />
    </div>
  )
}
