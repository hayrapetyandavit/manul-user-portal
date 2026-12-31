import { useState } from 'react'
import { Search } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '@/features/auth/use-auth'
import { useServiceTypes } from '@/features/service-types'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { cx } from '@/shared/lib/cx'
import { dayLabel, timeLabel } from '@/shared/lib/format'
import type { SitterListing } from '@/shared/types/api'
import { Button, ChipToggleGroup, EmptyState, ErrorState, Heading, Select, Skeleton, Text } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useSitters } from './api'
import styles from './browse-sitters.module.css'
import { SearchBar } from './search-bar'
import { nightsLabel } from './sitter-price'
import { SitterRow } from './sitter-row'
import { readSort, sortOptions, sortSitters } from './sort-sitters'
import { choiceParams, lengthLabel, readChoice, searchVisit, withParams } from './visit-choice'

const BUDGET = 30

export function BrowseSittersPage() {
  const { user } = useAuth()
  const [search, setSearch] = useSearchParams()
  const [open, setOpen] = useState(false)
  const serviceTypes = useServiceTypes()
  useDocumentTitle('Find a sitter')

  const choice = readChoice(search)
  const filters = {
    city: search.get('city') ?? '',
    name: search.get('name') ?? '',
    maxPrice: search.get('maxPrice') ?? '',
  }
  const sort = readSort(search.get('sort'))
  const medication = search.get('medication') === '1'
  const pets = user?.pets ?? []
  const pet = pets.find((item) => item.id === choice.pet) ?? (pets.length === 1 ? pets[0] : undefined)
  const types = serviceTypes.data ?? []
  const type = types.find((item) => item.code === choice.service)
  const overnight = Boolean(type?.overnight)
  const { visit, error } = searchVisit(choice, overnight, new Date())
  // The address can name an overnight service before its type loads, and that decides the dates.
  const typesPending = Boolean(choice.service && choice.date) && serviceTypes.isLoading

  const query = useSitters(
    {
      ...(filters.city ? { city: filters.city } : {}),
      ...(visit ? { startTime: visit.start.toISOString(), endTime: visit.end.toISOString() } : {}),
    },
    !typesPending,
  )

  const cap = filters.maxPrice === '' ? Number.NaN : Number(filters.maxPrice)
  const matching = (query.data ?? []).flatMap((sitter): SitterListing[] => {
    const name = `${sitter.firstName ?? ''} ${sitter.lastName ?? ''}`.toLowerCase()
    if (!name.includes(filters.name.toLowerCase())) return []
    if (medication && !sitter.sitterProfile.givesMedication) return []
    const services = sitter.sitterProfile.sitterServices.filter(
      (service) =>
        // Hours only make sense for daytime care, so a timed search for any care leaves stays out.
        (type ? service.type === type.code : !visit || !service.serviceType.overnight) &&
        (!pet || service.petTypes.includes(pet.type)) &&
        !(Number(service.price) > cap),
    )
    return services.length > 0 ? [{ ...sitter, sitterProfile: { ...sitter.sitterProfile, sitterServices: services } }] : []
  })
  const sitters = sortSitters(matching, sort, visit)
  const carried = choiceParams(withParams(search, { pet: pet?.id ?? null }))

  const update = (changes: Record<string, string | number | null>) =>
    setSearch((current) => withParams(current, changes), { replace: true, preventScrollReset: true })

  const pending = query.isLoading || typesPending
  const count = sitters.length === 1 ? '1 sitter' : `${sitters.length} sitters`
  const title = pending || query.isError ? 'Find a sitter' : visit ? `${count} ${sitters.length === 1 ? 'is' : 'are'} free` : count
  const when = visit
    ? overnight
      ? `${dayLabel(visit.start)} to ${dayLabel(visit.end)}`
      : `${dayLabel(visit.start)}, ${timeLabel(visit.start)}, ${lengthLabel(choice.length)}`
    : 'Any day'
  const chips = [...(medication ? ['medication'] : []), ...(cap === BUDGET ? ['budget'] : [])]

  return (
    <div className={styles.page}>
      <div className={cx(layout.bleed, styles.band)}>
        <section className={layout.inner} aria-label="Search">
          <button type="button" className={styles.summary} aria-expanded={open} onClick={() => setOpen(!open)}>
            <Search size={22} strokeWidth={1.8} aria-hidden="true" />
            <span className={styles.summaryCopy}>
              <strong>
                {type?.name ?? 'Any care'}
                {pet ? ` for ${pet.name}` : ''}
              </strong>
              <span>
                {filters.city ? `${filters.city}, ` : ''}
                {when}
              </span>
            </span>
            <span className={styles.change}>{open ? 'Close' : 'Change'}</span>
          </button>
          <div className={styles.panel} data-open={open || undefined}>
            <SearchBar
              // The address can change without this form, through Back or a link.
              key={JSON.stringify([choice, filters, pet?.id, types.length])}
              types={types}
              pets={pets}
              petId={pet?.id}
              choice={choice}
              filters={filters}
              error={error}
              submitLabel="Update"
              onSearch={(changes) => {
                update(changes)
                setOpen(false)
              }}
            />
          </div>
        </section>
      </div>
      <div className={styles.top}>
        <div aria-live="polite">
          <Heading level={1} className={styles.title}>
            {title}
          </Heading>
          <Text tone="secondary" className={styles.when}>
            {filters.city ? `${filters.city}. ` : ''}
            {when}
            {visit && overnight ? `, ${nightsLabel(choice.nights)}` : ''}
          </Text>
        </div>
        <div className={styles.tools}>
          <ChipToggleGroup
            label="Filters"
            value={chips}
            onChange={(next) =>
              update({
                medication: next.includes('medication') ? 1 : null,
                ...(next.includes('budget') === (cap === BUDGET) ? {} : { maxPrice: next.includes('budget') ? BUDGET : null }),
              })
            }
            options={[
              { value: 'medication', label: 'Gives medication' },
              { value: 'budget', label: `Up to $${BUDGET}${overnight ? ' a night' : ''}` },
            ]}
          />
          <div className={styles.sort}>
            <label htmlFor="sort-sitters" className="visually-hidden">
              Sort by
            </label>
            <Select
              id="sort-sitters"
              value={sort}
              onValueChange={(value) => update({ sort: value === 'recommended' ? null : value })}
              options={sortOptions}
            />
          </div>
        </div>
      </div>
      {pending ? (
        <div className={styles.loading}>
          <Skeleton height="9rem" radius="var(--radius-lg)" />
          <Skeleton height="9rem" radius="var(--radius-lg)" />
          <Skeleton height="9rem" radius="var(--radius-lg)" />
        </div>
      ) : query.isError ? (
        <ErrorState message="We couldn’t load sitters." onRetry={() => void query.refetch()} />
      ) : sitters.length === 0 ? (
        <EmptyState
          icon={<Search size={20} />}
          title={chips.length > 0 ? 'Nobody matches these filters' : visit ? 'Nobody is free for this visit' : 'No sitters match'}
          description={
            chips.length > 0
              ? 'Turn a filter off to see more sitters.'
              : visit
                ? 'Try another time, or search without a day.'
                : 'Try another city or another kind of care.'
          }
          action={
            <Button
              variant="secondary"
              onClick={() =>
                update(
                  chips.length > 0
                    ? { medication: null, maxPrice: null }
                    : visit
                      ? { date: null, time: null }
                      : { service: null, city: null, name: null, maxPrice: null },
                )
              }
            >
              {chips.length > 0 ? 'Turn filters off' : visit ? 'Search any day' : 'Clear search'}
            </Button>
          }
        />
      ) : (
        <ul className={styles.results} aria-busy={query.isPlaceholderData || undefined}>
          {sitters.map((sitter) => (
            <li key={sitter.id}>
              <SitterRow sitter={sitter} visit={visit} search={carried} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
