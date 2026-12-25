import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { addMonths } from 'date-fns'
import { toDay } from '@/features/availability/free-times'
import { dayLabel, timeLabel } from '@/shared/lib/format'
import type { Visit } from '@/features/availability/free-times'
import type { Pet } from '@/shared/types/api'
import { Button, ChoiceList, Field, Input, NumberInput, Select, Text } from '@/shared/ui'
import { DEFAULT_DROP_OFF, DEFAULT_START, lengthLabel, lengthOptions, type VisitChoice } from './visit-choice'
import styles from './sitters.module.css'

export type SitterFilters = { city: string; name: string; maxPrice: string }

type SearchPanelProps = {
  pets: Pet[]
  pet: Pet | undefined
  serviceName: string
  overnight: boolean
  choice: VisitChoice
  filters: SitterFilters
  visit: Visit | null
  error?: string
  onSearch: (changes: Record<string, string | number | null>) => void
}

const ANY_PET = 'any'

function nightsLabel(nights: number) {
  return nights === 1 ? '1 night' : `${nights} nights`
}

/** One line on a phone until someone wants to change it. Always open where there is room. */
export function SearchPanel({
  pets,
  pet,
  serviceName,
  overnight,
  choice,
  filters,
  visit,
  error,
  onSearch,
}: SearchPanelProps) {
  const [open, setOpen] = useState(false)
  const now = new Date()
  const when = visit
    ? `${dayLabel(visit.start)}, ${timeLabel(visit.start)}, ${overnight ? nightsLabel(choice.nights) : lengthLabel(choice.length)}`
    : 'Any time'

  return (
    <section aria-label="Search">
      <button type="button" className={styles.summary} aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className={styles.summaryCopy}>
          <Text as="span" weight="bold">
            {serviceName}
            {pet ? ` for ${pet.name}` : ''}
          </Text>
          <Text as="span" size="sm" tone="secondary">
            {when}
            {filters.city ? ` in ${filters.city}` : ''}
          </Text>
        </span>
        <span className={styles.change}>{open ? 'Close' : 'Change'}</span>
      </button>
      <form
        // The address can change without this form, through Back or a link.
        key={JSON.stringify([choice, filters])}
        className={styles.panel}
        data-open={open || undefined}
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          const text = (name: string) => String(data.get(name) ?? '').trim()
          const chosenPet = text('pet')
          onSearch({
            ...(chosenPet ? { pet: chosenPet === ANY_PET ? null : chosenPet } : {}),
            city: text('city'),
            name: text('name'),
            maxPrice: text('maxPrice'),
            date: text('date'),
            time: text('date') ? text('time') : null,
            ...(overnight ? { nights: text('nights'), pickup: text('pickup') } : { length: text('length') }),
          })
          setOpen(false)
        }}
      >
        {pets.length > 1 ? <PetChoice pets={pets} defaultValue={pet ? String(pet.id) : ANY_PET} /> : null}
        <div className={styles.fields}>
          <Field label="Day" htmlFor="search-date" error={error}>
            <Input
              id="search-date"
              name="date"
              type="date"
              min={toDay(now)}
              max={toDay(addMonths(now, 6))}
              defaultValue={choice.date}
              invalid={Boolean(error)}
            />
          </Field>
          <Field label={overnight ? 'Drop-off' : 'Start'} htmlFor="search-time">
            <Input
              id="search-time"
              name="time"
              type="time"
              step={1800}
              required
              defaultValue={choice.time || (overnight ? DEFAULT_DROP_OFF : DEFAULT_START)}
            />
          </Field>
          {overnight ? (
            <>
              <Field label="Nights" htmlFor="search-nights">
                <NumberInput id="search-nights" name="nights" min={1} max={7} required defaultValue={choice.nights} />
              </Field>
              <Field label="Pick-up" htmlFor="search-pickup">
                <Input id="search-pickup" name="pickup" type="time" step={1800} required defaultValue={choice.pickup} />
              </Field>
            </>
          ) : (
            <Field label="How long" htmlFor="search-length">
              <LengthSelect defaultValue={choice.length} />
            </Field>
          )}
          <Field label="City" htmlFor="search-city">
            <Input id="search-city" name="city" maxLength={100} placeholder="Any city" defaultValue={filters.city} />
          </Field>
        </div>
        <div className={styles.panelEnd}>
          <details className={styles.more} open={Boolean(filters.name || filters.maxPrice)}>
            <summary>
              More filters
              <ChevronDown size={18} aria-hidden="true" />
            </summary>
            <div className={styles.fields}>
              <Field label="Sitter’s name" htmlFor="search-name">
                <Input id="search-name" name="name" defaultValue={filters.name} />
              </Field>
              <Field label="Highest price (USD)" htmlFor="search-price">
                <NumberInput
                  id="search-price"
                  name="maxPrice"
                  min={0}
                  step="any"
                  placeholder="Any"
                  defaultValue={filters.maxPrice}
                />
              </Field>
            </div>
          </details>
          <Button type="submit" className={styles.submit}>
            Show sitters
          </Button>
        </div>
      </form>
    </section>
  )
}

function PetChoice({ pets, defaultValue }: { pets: Pet[]; defaultValue: string }) {
  const [value, setValue] = useState(defaultValue)
  return (
    <Field label="Who needs care?">
      <ChoiceList
        label="Pet"
        name="pet"
        value={value}
        onChange={setValue}
        options={[
          { value: ANY_PET, label: 'Any pet' },
          ...pets.map((item) => ({ value: String(item.id), label: item.name })),
        ]}
      />
    </Field>
  )
}

function LengthSelect({ defaultValue }: { defaultValue: number }) {
  const [value, setValue] = useState(String(defaultValue))
  return (
    <>
      <Select id="search-length" value={value} onValueChange={setValue} options={lengthOptions} />
      <input type="hidden" name="length" value={value} />
    </>
  )
}
