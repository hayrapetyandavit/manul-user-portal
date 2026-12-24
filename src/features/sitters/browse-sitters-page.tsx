import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import {
  optionsFrom,
  PET_TYPES,
  petTypeLabel,
  SERVICE_TYPES,
  serviceTypeLabel,
} from '@/shared/lib/labels'
import { ChipToggleGroup, EmptyState, ErrorState, Field, Input, NumberInput, PageHeader, Skeleton } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useSitters } from './api'
import { SitterCard } from './sitter-card'
import styles from './sitters.module.css'

export function BrowseSittersPage() {
  const query = useSitters()
  const [name, setName] = useState('')
  const [services, setServices] = useState<string[]>([])
  const [petTypes, setPetTypes] = useState<string[]>([])
  const [maxPrice, setMaxPrice] = useState('')
  useDocumentTitle('Sitters')

  const filtered = useMemo(() => {
    const needle = name.trim().toLowerCase()
    const cap = maxPrice.trim() === '' ? null : Number(maxPrice)
    return (query.data ?? []).filter((sitter) => {
      const label = `${sitter.firstName ?? ''} ${sitter.lastName ?? ''}`.toLowerCase()
      if (needle && !label.includes(needle)) return false
      const offered = sitter.sitterProfile.sitterServices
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
        description="Every active sitter except you. Filter here — the list itself isn’t searchable on the server."
      />
      <div className={styles.filters}>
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
            options={optionsFrom(SERVICE_TYPES, serviceTypeLabel)}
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
          description="Try a wider price or fewer filters."
        />
      ) : (
        <div className={layout.grid}>
          {filtered.map((sitter) => (
            <SitterCard key={sitter.id} sitter={sitter} />
          ))}
        </div>
      )}
    </div>
  )
}
