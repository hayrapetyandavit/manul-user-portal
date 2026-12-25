import { useId, useState } from 'react'
import { addMonths, format } from 'date-fns'
import { at, toDay } from '@/features/availability/free-times'
import { dayLabel, timeLabel } from '@/shared/lib/format'
import { deviceTimeZone } from '@/shared/lib/time-zone'
import type { SitterService } from '@/shared/types/api'
import { Button, ChoiceList, ErrorState, Field, Input, Section, Select, Skeleton, Text } from '@/shared/ui'
import type { FreeVisit } from './use-free-visit'
import { lengthLabel, lengthOptions, type VisitChoice } from './visit-choice'
import styles from './sitters.module.css'

type VisitPickerProps = {
  service: SitterService
  sitterName: string
  choice: VisitChoice
  free: FreeVisit
  onChange: (changes: Record<string, string | number | null>) => void
}

export function VisitPicker({ service, sitterName, choice, free, onChange }: VisitPickerProps) {
  const { query, days, day, times, nights, minutes, dropOff, visit } = free
  const overnight = service.serviceType.overnight
  const now = new Date()

  if (query.isLoading) return <Skeleton height="16rem" />
  if (query.isError || !query.data) {
    return <ErrorState message="We couldn’t load free times." onRetry={() => void query.refetch()} />
  }

  const zone = query.data.timezone
  const chosen = at(day, '12:00') ?? now
  return (
    <Section title={overnight ? 'Which nights?' : 'When?'}>
      {!overnight && service.durationMin == null ? (
        <Field label="How long" htmlFor="visit-length" className={styles.short}>
          <Select
            id="visit-length"
            value={String(choice.length)}
            onValueChange={(value) => onChange({ length: value })}
            options={lengthOptions}
          />
        </Field>
      ) : null}
      <ChoiceList
        label={overnight ? 'First night' : 'Day'}
        look="strip"
        value={day}
        onChange={(value) => onChange({ date: value })}
        options={days.map((item) => {
          const date = at(item.day, '12:00') ?? now
          return {
            value: item.day,
            disabled: !item.open,
            label: (
              <>
                <span className={styles.weekday} aria-hidden="true">
                  {item.day === toDay(now) ? 'Today' : format(date, 'EEE')}
                </span>
                <span className={styles.date} aria-hidden="true">
                  {format(date, 'd')}
                </span>
                <span className="visually-hidden">
                  {dayLabel(date)}
                  {item.open ? '' : ', nothing free'}
                </span>
              </>
            ),
          }
        })}
      />
      {overnight ? (
        <>
          <div className={styles.clocks}>
            <Field label="Drop-off" htmlFor="visit-dropoff">
              <Input
                id="visit-dropoff"
                type="time"
                step={1800}
                value={dropOff}
                onChange={(event) => onChange({ time: event.target.value })}
              />
            </Field>
            <Field label="Pick-up" htmlFor="visit-pickup">
              <Input
                id="visit-pickup"
                type="time"
                step={1800}
                value={choice.pickup}
                onChange={(event) => onChange({ pickup: event.target.value })}
              />
            </Field>
          </div>
          {nights.length > 0 ? (
            <ChoiceList
              label="Number of nights"
              value={String(choice.nights)}
              onChange={(value) => onChange({ nights: value, date: day })}
              options={[1, 2, 3, 4, 5, 6, 7].map((count) => ({
                value: String(count),
                label: count === 1 ? '1 night' : `${count} nights`,
                disabled: !nights.includes(count),
              }))}
            />
          ) : null}
        </>
      ) : (
        <TimeChoice times={times} value={choice.time} onChange={(time) => onChange({ time, date: day })} />
      )}
      {(overnight ? nights : times).length === 0 ? (
        <Text tone="secondary">
          {days.some((item) => item.open)
            ? `Nothing free ${overnight ? 'from' : 'on'} ${dayLabel(chosen)}. Pick another day.`
            : `${sitterName} has nothing free ${overnight ? 'for a stay' : `for ${lengthLabel(minutes)}`} in these weeks. Try a later day.`}
        </Text>
      ) : !visit && (overnight || choice.time) ? (
        <Text tone="secondary" role="status">
          {overnight
            ? 'That stay isn’t free. Pick fewer nights or another day.'
            : `${timeLabel(at(day, choice.time) ?? now)} isn’t free on ${dayLabel(chosen)}. Pick another time.`}
        </Text>
      ) : null}
      <LaterDay key={choice.date} day={choice.date} onPick={(value) => onChange({ date: value })} />
      {zone !== deviceTimeZone() ? (
        <Text size="sm" tone="secondary">
          Times are in your timezone, {deviceTimeZone().replaceAll('_', ' ')}. {sitterName} is in {zone.replaceAll('_', ' ')}.
        </Text>
      ) : null}
    </Section>
  )
}

/** Typing a date passes through half-finished ones, so it only counts once confirmed. */
function LaterDay({ day, onPick }: { day: string; onPick: (day: string) => void }) {
  const [value, setValue] = useState(day)
  const now = new Date()
  const last = toDay(addMonths(now, 6))
  const ready = value !== day && value >= toDay(now) && value <= last
  return (
    <Field label="Another day" htmlFor="visit-other-day" className={styles.short}>
      <div className={styles.otherDay}>
        <Input
          id="visit-other-day"
          type="date"
          min={toDay(now)}
          max={last}
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
        <Button variant="secondary" disabled={!ready} onClick={() => onPick(value)}>
          Go
        </Button>
      </div>
    </Field>
  )
}

const DAY_PARTS = [
  { label: 'Morning', from: '07:00', to: '12:00' },
  { label: 'Afternoon', from: '12:00', to: '17:00' },
  { label: 'Evening', from: '17:00', to: '21:30' },
]

function TimeChoice({ times, value, onChange }: { times: string[]; value: string; onChange: (time: string) => void }) {
  const name = useId()
  const [showAll, setShowAll] = useState(false)
  const isUsual = (time: string) => time >= '07:00' && time < '21:30'
  const unusual = times.filter((time) => !isUsual(time))
  // Sitters without set hours are free all night. Keep those times out of the way, not out of reach.
  const allShown = showAll || unusual.length === times.length || unusual.includes(value)
  const parts = allShown
    ? [{ label: 'Early', from: '00:00', to: '07:00' }, ...DAY_PARTS, { label: 'Late', from: '21:30', to: '24:00' }]
    : DAY_PARTS

  return (
    <div className={styles.times}>
      {parts.map((part) => {
        const inPart = times.filter((time) => time >= part.from && time < part.to)
        if (inPart.length === 0) return null
        return (
          <div key={part.label} className={styles.part}>
            <Text size="sm" weight="semibold">
              {part.label}
            </Text>
            <ChoiceList
              label={`${part.label} start times`}
              look="grid"
              name={name}
              value={value}
              onChange={onChange}
              options={inPart.map((time) => ({ value: time, label: timeLabel(new Date(`2000-01-01T${time}`)) }))}
            />
          </div>
        )
      })}
      {!allShown && unusual.length > 0 ? (
        <div>
          <Button variant="ghost" size="sm" onClick={() => setShowAll(true)}>
            Show early and late times
          </Button>
        </div>
      ) : null}
    </div>
  )
}
