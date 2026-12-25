import { useState } from 'react'
import { Search } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '@/features/auth/use-auth'
import { useServiceTypes } from '@/features/service-types'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { useMediaQuery } from '@/shared/hooks/use-media-query'
import type { SitterListing } from '@/shared/types/api'
import { Button, ChoiceList, EmptyState, ErrorState, Heading, Skeleton } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useSitters } from './api'
import { SearchPanel } from './search-panel'
import { SitterCard } from './sitter-card'
import { SitterPreview } from './sitter-preview'
import styles from './sitters.module.css'
import { choiceParams, readChoice, searchVisit, withParams } from './visit-choice'

const ANY_SERVICE = 'any'

export function BrowseSittersPage() {
  const { user } = useAuth()
  const [search, setSearch] = useSearchParams()
  const [previewId, setPreviewId] = useState<number | null>(null)
  const wide = useMediaQuery('(min-width: 1024px)')
  const serviceTypes = useServiceTypes()
  useDocumentTitle('Find a sitter')

  const choice = readChoice(search)
  const filters = {
    city: search.get('city') ?? '',
    name: search.get('name') ?? '',
    maxPrice: search.get('maxPrice') ?? '',
  }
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
  const sitters = (query.data ?? []).flatMap((sitter): SitterListing[] => {
    const name = `${sitter.firstName ?? ''} ${sitter.lastName ?? ''}`.toLowerCase()
    if (!name.includes(filters.name.toLowerCase())) return []
    const services = sitter.sitterProfile.sitterServices.filter(
      (service) =>
        // Hours only make sense for daytime care, so a timed search for any care leaves stays out.
        (type ? service.type === type.code : !visit || !service.serviceType.overnight) &&
        (!pet || service.petTypes.includes(pet.type)) &&
        !(Number(service.price) > cap),
    )
    return services.length > 0 ? [{ ...sitter, sitterProfile: { ...sitter.sitterProfile, sitterServices: services } }] : []
  })
  const preview = wide ? (sitters.find((sitter) => sitter.id === previewId) ?? sitters[0]) : undefined
  const carried = choiceParams(withParams(search, { pet: pet?.id ?? null }))

  const update = (changes: Record<string, string | number | null>) =>
    setSearch((current) => withParams(current, changes), { replace: true, preventScrollReset: true })

  const pending = query.isLoading || typesPending
  const title = pending
    ? 'Find a sitter'
    : `${sitters.length} ${sitters.length === 1 ? 'sitter' : 'sitters'}${visit ? ' free' : ''}`

  return (
    <div className={styles.browse}>
      <div aria-live="polite">
        <Heading level={1}>{title}</Heading>
      </div>
      <SearchPanel
        pets={pets}
        pet={pet}
        serviceName={type?.name ?? 'Any care'}
        overnight={overnight}
        choice={choice}
        filters={filters}
        visit={visit}
        error={error}
        onSearch={update}
      />
      {types.length > 0 ? (
        <ChoiceList
          label="Kind of care"
          value={type?.code ?? ANY_SERVICE}
          onChange={(value) => {
            const next = types.find((item) => item.code === value)
            update({
              service: value === ANY_SERVICE ? null : value,
              // 9 AM is a start, not a drop-off, and the other way round.
              ...(Boolean(next?.overnight) !== overnight ? { time: null } : {}),
            })
          }}
          options={[
            { value: ANY_SERVICE, label: 'Any care' },
            ...types.map((item) => ({ value: item.code, label: item.name })),
          ]}
        />
      ) : null}
      {pending ? (
        <div className={layout.tight}>
          <Skeleton height="7rem" />
          <Skeleton height="7rem" />
          <Skeleton height="7rem" />
        </div>
      ) : query.isError ? (
        <ErrorState message="We couldn’t load sitters." onRetry={() => void query.refetch()} />
      ) : sitters.length === 0 ? (
        <EmptyState
          icon={<Search size={20} />}
          title={visit ? 'Nobody is free for this visit' : 'No sitters match'}
          description={visit ? 'Try another time, or search without a day.' : 'Try another city or another kind of care.'}
          action={
            <Button
              variant="secondary"
              onClick={() =>
                update(visit ? { date: null, time: null } : { service: null, city: null, name: null, maxPrice: null })
              }
            >
              {visit ? 'Search any time' : 'Clear search'}
            </Button>
          }
        />
      ) : (
        <div className={styles.results} aria-busy={query.isPlaceholderData || undefined}>
          <ul className={styles.list}>
            {sitters.map((sitter) => (
              <li key={sitter.id}>
                <SitterCard
                  sitter={sitter}
                  visit={visit}
                  search={carried}
                  selected={sitter.id === preview?.id}
                  onSelect={wide ? () => setPreviewId(sitter.id) : undefined}
                />
              </li>
            ))}
          </ul>
          {preview ? <SitterPreview sitter={preview} visit={visit} search={carried} /> : null}
        </div>
      )}
    </div>
  )
}
