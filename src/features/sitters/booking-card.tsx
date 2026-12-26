import { useState, type ReactNode, type Ref } from 'react'
import { Minus, Plus } from 'lucide-react'
import { addToDay, at, daysBetween } from '@/features/availability/free-times'
import { PetPhoto } from '@/features/pets/pet-photo'
import { dayLabel, petAge, timeLabel } from '@/shared/lib/format'
import { petTypeLabel } from '@/shared/lib/labels'
import { deviceTimeZone } from '@/shared/lib/time-zone'
import type { Pet, SitterService } from '@/shared/types/api'
import { ChoiceList, ErrorState, Field, Input, Select, Skeleton, Text } from '@/shared/ui'
import styles from './booking-card.module.css'
import { nightsLabel } from './sitter-price'
import { TimeChoice } from './time-choice'
import type { FreeVisit } from './use-free-visit'
import { VisitCalendar } from './visit-calendar'
import { lengthLabel, lengthOptions, type VisitChoice } from './visit-choice'

type BookingCardProps = {
  ref?: Ref<HTMLElement>
  sitterName: string
  services: SitterService[]
  service: SitterService | undefined
  pets: Pet[]
  pet: Pet | undefined
  choice: VisitChoice
  free: FreeVisit
  price: { amount: string; unit: string } | null
  onChange: (changes: Record<string, string | number | null>) => void
  /** The button that goes on, and what happens then. */
  children: ReactNode
}

/** Pick the care, the days and the pet. Every choice goes to the address. */
export function BookingCard({
  ref,
  sitterName,
  services,
  service,
  pets,
  pet,
  choice,
  free,
  price,
  onChange,
  children,
}: BookingCardProps) {
  const [changingPet, setChangingPet] = useState(false)
  const suits = (item: SitterService) => !pet || item.petTypes.includes(pet.type)
  const left = services.filter((item) => !suits(item))

  return (
    <section ref={ref} tabIndex={-1} className={styles.card} aria-label={`Book ${sitterName}`}>
      {price ? (
        <p className={styles.price} aria-live="polite">
          <strong>{price.amount}</strong> {price.unit}
        </p>
      ) : null}
      {services.length > 1 ? (
        <ChoiceList
          label="Kind of care"
          look="segments"
          value={service ? String(service.id) : ''}
          onChange={(value) => {
            const next = services.find((item) => String(item.id) === value)
            if (!next) return
            const switchesKind = next.serviceType.overnight !== service?.serviceType.overnight
            onChange({ service: next.type, ...(switchesKind ? { time: null } : {}) })
          }}
          options={services.map((item) => ({
            value: String(item.id),
            label: item.serviceType.name,
            disabled: !suits(item),
          }))}
        />
      ) : null}
      {pet && left.length > 0 ? (
        <Text size="sm" tone="secondary">
          {service
            ? `Not for ${pet.name}: ${left.map((item) => item.serviceType.name.toLowerCase()).join(', ')}.`
            : `${sitterName} doesn’t look after pets like ${pet.name} (${petTypeLabel[pet.type].toLowerCase()}).`}
        </Text>
      ) : null}
      {service ? <WhenChoice service={service} sitterName={sitterName} choice={choice} free={free} onChange={onChange} /> : null}
      {pet ? (
        <div className={styles.block}>
          <div className={styles.pet}>
            <PetPhoto pet={pet} className={styles.petPhoto} iconSize={22} />
            <span className={styles.petCopy}>
              <strong>{pet.name}</strong>
              <span>
                {pet.breed}, {petAge(pet.birthDate)}
              </span>
            </span>
            {pets.length > 1 ? (
              <button type="button" className={styles.change} aria-expanded={changingPet} onClick={() => setChangingPet(!changingPet)}>
                {changingPet ? 'Close' : 'Change'}
                <span className="visually-hidden"> pet</span>
              </button>
            ) : null}
          </div>
          {changingPet ? (
            <ChoiceList
              label="Pet"
              value={String(pet.id)}
              onChange={(value) => onChange({ pet: value })}
              options={pets.map((item) => ({ value: String(item.id), label: item.name }))}
            />
          ) : null}
        </div>
      ) : null}
      {children}
    </section>
  )
}

type WhenChoiceProps = Pick<BookingCardProps, 'sitterName' | 'choice' | 'free' | 'onChange'> & { service: SitterService }

function WhenChoice({ service, sitterName, choice, free, onChange }: WhenChoiceProps) {
  // As in other calendars: the first tap is the drop-off day, and a later one the pick-up day.
  const [pickingEnd, setPickingEnd] = useState(false)
  const [editingTimes, setEditingTimes] = useState(false)
  const { query, days, day, times, nights, nightsFrom, minutes, dropOff, visit } = free
  const { overnight } = service.serviceType

  if (query.isError) return <ErrorState message="We couldn’t load free times." onRetry={query.refetch} />
  if (query.isLoading && !query.timezone) return <Skeleton height="20rem" radius="var(--radius-lg)" />

  const chosen = at(day, '12:00') ?? new Date()
  const ends = overnight && pickingEnd ? nights.map((count) => addToDay(day, count)) : []

  function pickDay(next: string) {
    if (!overnight) {
      onChange({ date: next })
      return
    }
    if (ends.includes(next)) {
      onChange({ date: day, nights: daysBetween(day, next) })
      setPickingEnd(false)
      return
    }
    // Keeps the length of the stay where it fits.
    const fitting = nightsFrom(next)
    const kept = fitting.filter((count) => count <= choice.nights).at(-1) ?? fitting[0] ?? 1
    onChange({ date: next, nights: kept })
    setPickingEnd(true)
  }

  const clock = (time: string) => timeLabel(at(day, time) ?? chosen)
  const fewer = nights.filter((count) => count < choice.nights).at(-1)
  const more = nights.find((count) => count > choice.nights)
  const zone = query.timezone
  return (
    <>
      {!overnight && service.durationMin == null ? (
        <Field label="How long" htmlFor="visit-length">
          <Select
            id="visit-length"
            value={String(choice.length)}
            onValueChange={(value) => onChange({ length: value })}
            options={lengthOptions}
          />
        </Field>
      ) : null}
      <div className={styles.calendar} aria-busy={query.isLoading || undefined}>
        <VisitCalendar
          label={overnight ? 'Drop-off and pick-up day' : 'Day'}
          free={free}
          stayNights={overnight && nights.length > 0 ? choice.nights : null}
          alsoOpen={ends}
          onPick={pickDay}
        />
      </div>
      {overnight ? (
        <div className={styles.block}>
          <div className={styles.nights}>
            <div aria-live="polite">
              <strong>{nightsLabel(choice.nights)}</strong>
              <span className={styles.quiet}>
                {pickingEnd
                  ? 'Tap the pick-up day, or use the buttons'
                  : `${dayLabel(chosen)} to ${dayLabel(at(addToDay(day, choice.nights), '12:00') ?? chosen)}`}
              </span>
            </div>
            <button
              type="button"
              className={styles.step}
              aria-label="Fewer nights"
              disabled={fewer == null}
              onClick={() => onChange({ nights: fewer ?? null, date: day })}
            >
              <Minus size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={styles.step}
              aria-label="More nights"
              disabled={more == null}
              onClick={() => onChange({ nights: more ?? null, date: day })}
            >
              <Plus size={18} aria-hidden="true" />
            </button>
          </div>
          <div className={styles.clockLine}>
            <span className={styles.quiet}>
              Drop-off {clock(dropOff)}, pick-up {clock(choice.pickup)}
            </span>
            <button type="button" className={styles.change} aria-expanded={editingTimes} onClick={() => setEditingTimes(!editingTimes)}>
              {editingTimes ? 'Done' : 'Change'}
              <span className="visually-hidden"> times</span>
            </button>
          </div>
          {editingTimes ? (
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
          ) : null}
        </div>
      ) : times.length > 0 ? (
        <div className={styles.block}>
          <strong>
            {dayLabel(chosen)}, {lengthLabel(minutes)}
          </strong>
          <TimeChoice times={times} value={choice.time} onChange={(time) => onChange({ time, date: day })} />
        </div>
      ) : null}
      {query.isLoading ? null : (overnight ? nights : times).length === 0 ? (
        <Text size="sm" tone="secondary" role="status">
          {days.some((item) => item.open)
            ? `Nothing free ${overnight ? 'from' : 'on'} ${dayLabel(chosen)}. Pick another day.`
            : `${sitterName} has nothing free ${overnight ? 'for a stay' : `for ${lengthLabel(minutes)}`} in these weeks. Try later ones.`}
        </Text>
      ) : !visit && (overnight || choice.time) ? (
        <Text size="sm" tone="secondary" role="status">
          {overnight
            ? 'That stay isn’t free. Pick fewer nights or another day.'
            : `${clock(choice.time)} isn’t free on ${dayLabel(chosen)}. Pick another time.`}
        </Text>
      ) : null}
      {zone && zone !== deviceTimeZone() ? (
        <Text size="sm" tone="secondary">
          Times are in your timezone, {deviceTimeZone().replaceAll('_', ' ')}. {sitterName} is in {zone.replaceAll('_', ' ')}.
        </Text>
      ) : null}
    </>
  )
}
