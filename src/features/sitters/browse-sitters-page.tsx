import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { useServiceTypes } from '@/features/service-types'
import { useDebouncedValue } from '@/shared/hooks/use-debounced-value'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { optionsFrom, PET_TYPES, petTypeLabel } from '@/shared/lib/labels'
import { ChipToggleGroup, DateTimeInput, EmptyState, ErrorState, Field, Input, NumberInput, PageHeader, Skeleton } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useSitters } from './api'
import { SitterCard } from './sitter-card'
import { readVisitTimes } from './visit-times'
import styles from './sitters.module.css'

export function BrowseSittersPage() {
  const [name, setName] = useState('')
  const [city, setCity] = useState('')
  const [startValue, setStartValue] = useState('')
  const [endValue, setEndValue] = useState('')
  const searchedCity = useDebouncedValue(city.trim())
  const { visit, error: visitError } = useMemo(() => readVisitTimes(startValue, endValue), [endValue, startValue])
  const query = useSitters({ ...(searchedCity ? { city: searchedCity } : {}), ...visit })
  const serviceTypes = useServiceTypes()
  const [services, setServices] = useState<string[]>([])
  const [petTypes, setPetTypes] = useState<string[]>([])
  const [maxPrice, setMaxPrice] = useState('')
  useDocumentTitle('Sitters')

  const filtered = useMemo(() => {
    const needle = name.trim().toLowerCase()
    const cap = maxPrice.trim() === '' ? null : Number(maxPrice)
    return (query.data ?? []).filter((sitter) => {
      const offered = sitter.sitterProfile.sitterServices
      if (offered.length === 0) return false
      const label = `${sitter.firstName ?? ''} ${sitter.lastName ?? ''}`.toLowerCase()
      if (needle && !label.includes(needle)) return false
      if (services.length > 0 && !offered.some((service) => services.includes(service.type))) return false
      if (petTypes.length > 0 && !offered.some((service) => service.petTypes.some((type) => petTypes.includes(type)))) {
        return false
      }
      if (cap != null && !Number.isNaN(cap)) {
        const matchesPrice = offered.some((service) => Number(service.price) <= cap)
        if (!matchesPrice) return false
      }
      return true
    })
  }, [maxPrice, name, petTypes, query.data, services])

  return (
    <div className={layout.stack}>
      <PageHeader
        title="Find a sitter"
        description="Search by city, date, service, and price."
      />
      <div className={styles.filters}>
        <div className={styles.visitRow}>
          <Field label="City" htmlFor="sitter-city">
            <Input id="sitter-city" value={city} maxLength={100} onChange={(event) => setCity(event.target.value)} placeholder="Any city" />
          </Field>
          <Field label="From" htmlFor="visit-start" hint={endValue && !startValue ? 'Add a start to search by date.' : undefined}>
            <DateTimeInput id="visit-start" value={startValue} onChange={(event) => setStartValue(event.target.value)} />
          </Field>
          <Field
            label="To"
            htmlFor="visit-end"
            error={visitError}
            hint={startValue && !endValue ? 'Add an end to search by date.' : undefined}
          >
            <DateTimeInput id="visit-end" value={endValue} invalid={Boolean(visitError)} onChange={(event) => setEndValue(event.target.value)} />
          </Field>
        </div>
        <div className={styles.searchRow}>
          <Field label="Name" htmlFor="sitter-search">
            <Input
              id="sitter-search"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Search by name"
            />
          </Field>
          <Field label="Max price" htmlFor="max-price" hint="USD">
            <NumberInput
              id="max-price"
              min={0}
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
              placeholder="Any"
            />
          </Field>
        </div>
        <Field label="Service">
          <ChipToggleGroup
            label="Service type"
            options={(serviceTypes.data ?? []).map(({ code, name }) => ({ value: code, label: name }))}
            value={services}
            onChange={setServices}
          />
        </Field>
        <Field label="Pet type">
          <ChipToggleGroup
            label="Pet type"
            options={optionsFrom(PET_TYPES, petTypeLabel)}
            value={petTypes}
            onChange={setPetTypes}
          />
        </Field>
      </div>
      {query.isLoading ? (
        <div className={layout.grid}>
          <Skeleton height="10rem" />
          <Skeleton height="10rem" />
          <Skeleton height="10rem" />
        </div>
      ) : query.isError ? (
        <ErrorState message="We couldn’t load sitters." onRetry={() => void query.refetch()} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Search size={20} />}
          title="No sitters match"
          description="Try another time, a nearby city, or fewer filters."
        />
      ) : (
        <div className={layout.grid}>
          {filtered.map((sitter) => (
            <SitterCard key={sitter.id} sitter={sitter} visit={visit} />
          ))}
        </div>
      )}
    </div>
  )
}
