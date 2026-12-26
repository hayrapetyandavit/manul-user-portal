import { useId, useState, type ReactNode } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import { addMonths } from 'date-fns'
import { addToDay, daysBetween, MAX_NIGHTS, toDay } from '@/features/availability/free-times'
import { cx } from '@/shared/lib/cx'
import type { Pet, ServiceType } from '@/shared/types/api'
import { Button, Field, Input, NumberInput, Select } from '@/shared/ui'
import { DayField } from './day-field'
import styles from './search-bar.module.css'
import { DEFAULT_DROP_OFF, DEFAULT_START, lengthOptions, type VisitChoice } from './visit-choice'

export type SearchChanges = Record<string, string | number | null>

export type SearchFilters = { city: string; name: string; maxPrice: string }

type SearchBarProps = {
  types: ServiceType[]
  pets?: Pet[]
  petId?: number
  choice: VisitChoice
  filters: SearchFilters
  error?: string
  submitLabel: ReactNode
  onSearch: (changes: SearchChanges) => void
  /** Floats over the photo of the home page, without the finer filters. */
  floating?: boolean
}

export function SearchBar({
  types,
  pets = [],
  petId,
  choice,
  filters,
  error,
  submitLabel,
  onSearch,
  floating = false,
}: SearchBarProps) {
  const id = useId()
  const now = new Date()
  const today = toDay(now)
  const [service, setService] = useState(choice.service)
  const [pet, setPet] = useState(petId ? String(petId) : '')
  const [city, setCity] = useState(filters.city)
  const [date, setDate] = useState(choice.date)
  const [until, setUntil] = useState(choice.date ? addToDay(choice.date, choice.nights) : '')
  const [length, setLength] = useState(String(choice.length))
  const [problem, setProblem] = useState<string>()

  const overnight = Boolean(types.find((type) => type.code === service)?.overnight)
  // 9 AM is a start, not a drop-off, and the other way round.
  const [startedOvernight] = useState(overnight)
  const time = overnight === startedOvernight ? choice.time : ''
  const shownError = problem ?? error

  function pickDate(value: string) {
    setProblem(undefined)
    setDate(value)
    if (value && (!until || until <= value)) setUntil(addToDay(value, choice.nights))
  }

  return (
    <form
      className={cx(styles.bar, floating && styles.floating)}
      role="search"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        const text = (name: string) => String(data.get(name) ?? '').trim()
        const nights = date && until ? daysBetween(date, until) : choice.nights
        if (overnight && date && (nights < 1 || nights > MAX_NIGHTS)) {
          setProblem(nights < 1 ? 'Pick-up has to be after drop-off.' : `A stay can be up to ${MAX_NIGHTS} nights.`)
          return
        }
        onSearch({
          service,
          city: city.trim(),
          date,
          ...(pets.length > 0 ? { pet } : {}),
          ...(overnight ? { nights: date ? nights : null, length: null } : { nights: null, pickup: null }),
          ...(floating
            ? {}
            : {
                name: text('name'),
                maxPrice: text('maxPrice'),
                time: date ? text('time') : null,
                ...(overnight ? { pickup: text('pickup') } : { length }),
              }),
        })
      }}
    >
      <div className={styles.main}>
        <div className={styles.cells}>
          {pets.length > 0 ? (
            <Cell label="Pet" htmlFor={`${id}-pet`}>
              <select id={`${id}-pet`} className={styles.control} value={pet} onChange={(event) => setPet(event.target.value)}>
                <option value="">Any pet</option>
                {pets.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </Cell>
          ) : null}
          <Cell label="Care" htmlFor={`${id}-care`}>
            <select
              id={`${id}-care`}
              className={styles.control}
              value={service}
              onChange={(event) => setService(event.target.value)}
            >
              <option value="">Any care</option>
              {types.map((type) => (
                <option key={type.code} value={type.code}>
                  {type.name}
                </option>
              ))}
            </select>
          </Cell>
          <Cell label="City" htmlFor={`${id}-city`}>
            <input
              id={`${id}-city`}
              className={styles.control}
              maxLength={100}
              placeholder="Any city"
              autoComplete="address-level2"
              value={city}
              onChange={(event) => setCity(event.target.value)}
            />
          </Cell>
          <Cell label={overnight ? 'Drop-off' : 'Day'} htmlFor={`${id}-date`}>
            <DayField
              id={`${id}-date`}
              value={date}
              onChange={pickDate}
              min={today}
              max={toDay(addMonths(now, 6))}
              placeholder="Any day"
            />
          </Cell>
          {overnight ? (
            <Cell label="Pick-up" htmlFor={`${id}-until`}>
              <DayField
                id={`${id}-until`}
                value={date ? until : ''}
                onChange={(value) => {
                  setProblem(undefined)
                  setUntil(value)
                }}
                min={addToDay(date || today, 1)}
                max={addToDay(date || today, MAX_NIGHTS)}
                placeholder={date ? 'Pick a day' : 'After drop-off'}
                disabled={!date}
              />
            </Cell>
          ) : null}
        </div>
        <Button type="submit" size="lg" icon={floating ? <Search size={20} aria-hidden="true" /> : undefined} className={styles.submit}>
          {submitLabel}
        </Button>
      </div>
      {shownError ? (
        <p className={styles.error} role="alert">
          {shownError}
        </p>
      ) : null}
      {floating ? null : (
        <details className={styles.more} open={Boolean(filters.name || filters.maxPrice || choice.time) || undefined}>
          <summary>
            Times and more filters
            <ChevronDown size={18} aria-hidden="true" />
          </summary>
          <div className={styles.fields}>
            <Field label={overnight ? 'Drop-off time' : 'Start time'} htmlFor={`${id}-time`}>
              <Input
                key={String(overnight)}
                id={`${id}-time`}
                name="time"
                type="time"
                step={1800}
                required
                defaultValue={time || (overnight ? DEFAULT_DROP_OFF : DEFAULT_START)}
              />
            </Field>
            {overnight ? (
              <Field label="Pick-up time" htmlFor={`${id}-pickup`}>
                <Input id={`${id}-pickup`} name="pickup" type="time" step={1800} required defaultValue={choice.pickup} />
              </Field>
            ) : (
              <Field label="How long" htmlFor={`${id}-length`}>
                <Select id={`${id}-length`} value={length} onValueChange={setLength} options={lengthOptions} />
              </Field>
            )}
            <Field label="Highest price (USD)" htmlFor={`${id}-price`}>
              <NumberInput id={`${id}-price`} name="maxPrice" min={0} step="any" placeholder="Any" defaultValue={filters.maxPrice} />
            </Field>
            <Field label="Sitter’s name" htmlFor={`${id}-name`}>
              <Input id={`${id}-name`} name="name" defaultValue={filters.name} />
            </Field>
          </div>
        </details>
      )}
    </form>
  )
}

function Cell({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <div className={styles.cell}>
      <label htmlFor={htmlFor}>{label}</label>
      {children}
    </div>
  )
}
