import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import { useAuth } from '@/features/auth/use-auth'
import { ReviewList, UserRating } from '@/features/reviews'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { experienceLabel, firstName, fullName, initials, money, visitLabel } from '@/shared/lib/format'
import { petTypeLabel, servicePriceUnit } from '@/shared/lib/labels'
import {
  ActionBar,
  Avatar,
  BackLink,
  Button,
  ButtonLink,
  Card,
  ChoiceList,
  EmptyState,
  ErrorState,
  Heading,
  Section,
  Skeleton,
  Text,
} from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { usePublicUser } from './api'
import { RequestReview } from './request-review'
import { priceLabel } from './sitter-price'
import { useFreeVisit } from './use-free-visit'
import { choiceParams, lengthLabel, readChoice, withParams } from './visit-choice'
import { VisitPicker } from './visit-picker'
import styles from './sitters.module.css'

/** Pick a visit, then check it. Both steps read the same address, so Back returns with nothing lost. */
export function SitterPublicPage() {
  const userId = Number(useParams().userId)
  const navigate = useNavigate()
  const [search, setSearch] = useSearchParams()
  const { user } = useAuth()
  const query = usePublicUser(userId)
  const profile = query.data
  useDocumentTitle(profile ? fullName(profile) : 'Sitter')

  const choice = readChoice(search)
  const sitter = profile?.sitterProfile ?? null
  const services = sitter?.sitterServices ?? []
  const pets = user?.pets ?? []
  const takes = (type: (typeof pets)[number]['type']) => services.some((service) => service.petTypes.includes(type))
  const pet = pets.find((item) => item.id === choice.pet) ?? pets.find((item) => takes(item.type)) ?? pets[0]
  const suitable = pet ? services.filter((service) => service.petTypes.includes(pet.type)) : []
  const service = suitable.find((item) => item.type === choice.service) ?? suitable[0]
  const isSelf = user?.id === userId
  const canBook = !isSelf && service != null
  const free = useFreeVisit(sitter?.id, canBook ? service : undefined, choice)

  if (query.isLoading) return <Skeleton height="18rem" />
  if (query.isError || !profile) {
    return <ErrorState message="We couldn’t find this person." onRetry={() => void query.refetch()} />
  }

  const name = firstName(profile, 'This sitter')
  const { visit } = free
  const price = service && sitter ? priceLabel(service, visit, sitter.timezone) : null
  const page = paths.sitter(userId)
  const update = (changes: Record<string, string | number | null>) =>
    setSearch((current) => withParams(current, changes), { replace: true, preventScrollReset: true })

  if (search.get('step') === 'review' && canBook && pet && sitter && price) {
    if (free.query.isLoading) return <Skeleton height="18rem" />
    if (visit) {
      return (
        <RequestReview
          sitter={profile}
          sitterProfileId={sitter.id}
          service={service}
          pet={pet}
          visit={visit}
          price={price}
          backTo={`${page}?${withParams(search, { step: null })}`}
        />
      )
    }
  }

  return (
    <div className={`${styles.profile} ${layout.flow}`}>
      <div className={styles.intro}>
        <BackLink to={`${paths.sitters}?${choiceParams(search)}`}>Search</BackLink>
        <div className={layout.media}>
          <Avatar src={profile.picture} alt="" fallback={initials(profile)} size="lg" />
          <div className={layout.mediaCopy}>
            <Heading level={1}>{fullName(profile)}</Heading>
            <UserRating userId={profile.id} />
            <Text size="sm" tone="secondary">
              {sitter?.city ? `${sitter.city}. ` : ''}
              {experienceLabel(sitter?.experienceYears)}
            </Text>
          </div>
        </div>
        <Text relaxed>{sitter?.description || 'This sitter hasn’t written a bio yet.'}</Text>
      </div>
      <div className={styles.booking}>
        {services.length === 0 ? (
          <EmptyState title="No services listed" description="This profile doesn’t offer bookable services yet." />
        ) : isSelf ? (
          <Card className={layout.tight}>
            <Heading level={2}>This is how owners see you</Heading>
            {services.map((item) => (
              <div key={item.id} className={layout.between}>
                <Text>{item.serviceType.name}</Text>
                <Text weight="bold">
                  {money(item.price)} {servicePriceUnit(item.serviceType)}
                </Text>
              </div>
            ))}
          </Card>
        ) : !pet ? (
          <Card className={layout.tight}>
            <Heading level={2}>Who needs care?</Heading>
            <Text tone="secondary">Add your pet first, then pick a time with {name}.</Text>
            <div>
              <ButtonLink to={paths.petNew}>Add a pet</ButtonLink>
            </div>
          </Card>
        ) : (
          <>
            {pets.length > 1 ? (
              <Section title="Who needs care?">
                <ChoiceList
                  label="Pet"
                  value={String(pet.id)}
                  onChange={(value) => update({ pet: value })}
                  options={pets.map((item) => ({ value: String(item.id), label: item.name }))}
                />
              </Section>
            ) : null}
            <Section title={`What does ${pet.name} need?`}>
              {service ? null : (
                <Text tone="secondary">
                  {name} doesn’t look after pets like {pet.name} ({petTypeLabel[pet.type].toLowerCase()}).
                </Text>
              )}
              <ChoiceList
                label="Service"
                look="cards"
                value={service ? String(service.id) : ''}
                onChange={(value) => {
                  const next = services.find((item) => String(item.id) === value)
                  if (!next) return
                  const switchesKind = next.serviceType.overnight !== service?.serviceType.overnight
                  update({ service: next.type, ...(switchesKind ? { time: null } : {}) })
                }}
                options={services.map((item) => {
                  const fits = item.petTypes.includes(pet.type)
                  return {
                    value: String(item.id),
                    disabled: !fits,
                    label: (
                      <>
                        <span className={styles.serviceCopy}>
                          <span className={styles.serviceName}>
                            {item.serviceType.name}
                            {item.durationMin ? `, ${lengthLabel(item.durationMin)}` : ''}
                          </span>
                          {fits ? (
                            item.description ? (
                              <span className={styles.serviceDetail}>{item.description}</span>
                            ) : null
                          ) : (
                            <span className={styles.serviceDetail}>
                              Only for: {item.petTypes.map((type) => petTypeLabel[type]).join(', ')}
                            </span>
                          )}
                        </span>
                        <span className={styles.servicePrice}>
                          <strong>{money(item.price)}</strong>
                          <span className={styles.serviceDetail}>{servicePriceUnit(item.serviceType)}</span>
                        </span>
                      </>
                    ),
                  }
                })}
              />
            </Section>
            {service ? (
              <VisitPicker service={service} sitterName={name} choice={choice} free={free} onChange={update} />
            ) : null}
          </>
        )}
      </div>
      <div className={styles.reviews}>
        <Section title="Reviews">
          <ReviewList userId={profile.id} />
        </Section>
      </div>
      {canBook && pet && price ? (
        <div className={styles.bar}>
          <ActionBar
            title={price.amount}
            detail={
              visit
                ? visitLabel(visit.start, visit.end)
                : service.serviceType.overnight
                  ? 'Pick your nights'
                  : 'Pick a time'
            }
          >
            <Button
              disabled={!visit}
              onClick={() =>
                void navigate({
                  pathname: page,
                  // Spell out the defaults, so the check shows exactly this visit.
                  search: withParams(search, {
                    pet: pet.id,
                    service: service.type,
                    date: free.day,
                    time: service.serviceType.overnight ? free.dropOff : choice.time,
                    step: 'review',
                  }).toString(),
                })
              }
            >
              Review request
            </Button>
          </ActionBar>
        </div>
      ) : null}
    </div>
  )
}
