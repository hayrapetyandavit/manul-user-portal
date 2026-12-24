import { useState } from 'react'
import { Plus } from 'lucide-react'
import { parseTimeToMinutes } from '@/features/availability/coverage'
import { deviceZoneLabel, localDaysToUtc, tryUtcDaysToLocal, weekdayName } from '@/features/availability/hours'
import styles from '@/features/availability/availability.module.css'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { ApiError } from '@/shared/api/http'
import { formatTimeRange } from '@/shared/lib/format'
import type { WeeklyHoursDay } from '@/shared/types/api'
import {
  Alert,
  Badge,
  Button,
  Card,
  Checkbox,
  ConfirmDialog,
  EmptyState,
  ErrorState,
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

type DayDraft = {
  weekday: number
  open: boolean
  start: string
  end: string
}

function blankWeek(): DayDraft[] {
  return [1, 2, 3, 4, 5, 6, 7].map((weekday) => ({
    weekday,
    open: false,
    start: '09:00',
    end: '18:00',
  }))
}

function draftFrom(days: WeeklyHoursDay[]) {
  const local = tryUtcDaysToLocal(days)
  if (!local) return null
  return blankWeek().map((day) => {
    const saved = local.find((item) => item.weekday === day.weekday)
    return saved ? { weekday: day.weekday, open: true, start: saved.start, end: saved.end } : day
  })
}

function toPayload(days: DayDraft[]) {
  return localDaysToUtc(
    days.filter((day) => day.open).map((day) => ({ weekday: day.weekday, start: day.start, end: day.end })),
  )
}

export function AvailabilityPage() {
  const hoursQuery = useWeeklyHours()
  const overridesQuery = useDateOverrides()
  const saveHours = useSetWeeklyHours()
  const deleteOverride = useDeleteDateOverride()
  const { push } = useToast()
  const [draftOverride, setDraftOverride] = useState<DayDraft[] | null>(null)
  const [dayError, setDayError] = useState<string | null>(null)
  const [confirmClear, setConfirmClear] = useState(false)
  const [creating, setCreating] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  useDocumentTitle('Availability')

  const loadedDays = hoursQuery.data ? draftFrom(hoursQuery.data.days) : blankWeek()
  const days = draftOverride ?? loadedDays ?? blankWeek()
  const openCount = days.filter((day) => day.open).length
  const savedCount = hoursQuery.data?.days.length ?? 0

  function updateDay(weekday: number, patch: Partial<DayDraft>) {
    setDayError(null)
    setDraftOverride((current) => {
      const base = current ?? (hoursQuery.data ? draftFrom(hoursQuery.data.days) : blankWeek()) ?? blankWeek()
      return base.map((day) => (day.weekday === weekday ? { ...day, ...patch } : day))
    })
  }

  function invalidDay() {
    return days.find((day) => {
      if (!day.open) return false
      const start = parseTimeToMinutes(day.start)
      const end = parseTimeToMinutes(day.end)
      return !Number.isFinite(start) || !Number.isFinite(end) || end <= start
    })
  }

  async function save(payload: WeeklyHoursDay[]) {
    try {
      const saved = await saveHours.mutateAsync(payload)
      setDraftOverride(draftFrom(saved.days))
      push({ title: payload.length === 0 ? 'Weekly hours cleared' : 'Weekly hours saved' })
    } catch (error) {
      push({
        title: 'Couldn’t save weekly hours',
        description: error instanceof ApiError ? error.message : undefined,
        tone: 'error',
      })
    }
  }

  function requestSave() {
    const broken = invalidDay()
    if (broken) {
      setDayError(`${weekdayName(broken.weekday)} needs an end time after the start.`)
      return
    }
    let payload: WeeklyHoursDay[]
    try {
      payload = toPayload(days)
    } catch (error) {
      setDayError(error instanceof Error ? error.message : 'Those hours can’t be saved.')
      return
    }
    if (payload.length === 0 && savedCount > 0) {
      setConfirmClear(true)
      return
    }
    void save(payload)
  }

  const overrides = overridesQuery.data ?? []

  return (
    <div className={layout.stack}>
      <PageHeader
        title="Availability"
        description={`Times use your device clock, ${deviceZoneLabel()}. They’re saved in UTC. Leave every day off to accept requests at any time. Saving one day closes the days you leave off.`}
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
                <Text weight="semibold">Weekly hours</Text>
                <Text size="sm" tone="secondary">
                  Enter hours in {deviceZoneLabel()}. The server stores the UTC equivalent.
                </Text>
              </div>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setDayError(null)
                  setDraftOverride((current) => {
                    const base = current ?? (hoursQuery.data ? draftFrom(hoursQuery.data.days) : blankWeek()) ?? blankWeek()
                    return base.map((day) =>
                      day.weekday <= 5 ? { ...day, open: true, start: '09:00', end: '18:00' } : day,
                    )
                  })
                }}
              >
                Weekdays, 09:00–18:00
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
              {days.map((day) => (
                  <div key={day.weekday} className={styles.day}>
                    <div className={styles.dayMain}>
                      <Switch
                        label={weekdayName(day.weekday)}
                        checked={day.open}
                        onCheckedChange={(open) => updateDay(day.weekday, { open })}
                      />
                      {day.open ? (
                        <div className={styles.times}>
                          <Input
                            className={styles.timeField}
                            type="time"
                            step={60}
                            aria-label={`${weekdayName(day.weekday)} start`}
                            value={day.start}
                            onChange={(event) => updateDay(day.weekday, { start: event.target.value })}
                          />
                          <Text size="sm" tone="muted">
                            to
                          </Text>
                          <Input
                            className={styles.timeField}
                            type="time"
                            step={60}
                            aria-label={`${weekdayName(day.weekday)} end`}
                            value={day.end === '24:00' ? '' : day.end}
                            disabled={day.end === '24:00'}
                            onChange={(event) => updateDay(day.weekday, { end: event.target.value })}
                          />
                          <div className={styles.midnight}>
                            <Checkbox
                              label="Ends at midnight"
                              checked={day.end === '24:00'}
                              onCheckedChange={(checked) => updateDay(day.weekday, { end: checked ? '24:00' : '18:00' })}
                            />
                          </div>
                        </div>
                      ) : (
                        <Text size="sm" tone="muted">
                          Closed
                        </Text>
                      )}
                    </div>
                  </div>
                ))}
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
          Upcoming blocks and extra openings, in your device time. Past dates drop off on their own.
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
          <div className={layout.grid}>
            {overrides.map((override) => (
              <Card key={override.id}>
                <div className={layout.stack}>
                  <div className={layout.between}>
                    <Badge tone={override.isAvailable ? 'success' : 'error'}>
                      {override.isAvailable ? 'Extra hours' : 'Blocked'}
                    </Badge>
                    <Button size="sm" variant="ghost" onClick={() => setDeletingId(override.id)}>
                      Delete
                    </Button>
                  </div>
                  <Text weight="semibold">{formatTimeRange(override.startTime, override.endTime)}</Text>
                  {override.reason ? (
                    <Text size="sm" tone="secondary">
                      {override.reason}
                    </Text>
                  ) : (
                    <Text size="sm" tone="muted">
                      No private note
                    </Text>
                  )}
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
