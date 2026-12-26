import { useRef } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import { useAuth } from '@/features/auth/use-auth'
import { RatingSummary, ReviewList } from '@/features/reviews'
import { ServiceIcon } from '@/features/service-types'
import { ApiError } from '@/shared/api/http'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { firstName, initials, money, shortName, visitLabel, yearsLabel } from '@/shared/lib/format'
import { petTypeLabel, servicePriceUnit } from '@/shared/lib/labels'
import {
  ActionBar,
  Avatar,
  BackLink,
  Button,
  ButtonLink,
  EmptyState,
  ErrorState,
  Heading,
  Skeleton,
  Text,
} from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useSitter } from './api'
import { BookingCard } from './booking-card'
import { PhotoGallery } from './photo-gallery'
import { RequestReview } from './request-review'
import { priceLabel } from './sitter-price'
import styles from './sitter-page.module.css'
import { useFreeVisit } from './use-free-visit'
import { choiceParams, lengthLabel, readChoice, withParams } from './visit-choice'

/** Pick a visit, then check it. Both steps read the same address, so Back returns with nothing lost. */
export function SitterPublicPage() {
  const userId = Number(useParams().userId)
  const navigate = useNavigate()
  const card = useRef<HTMLElement>(null)
  const [search, setSearch] = useSearchParams()
  const { user } = useAuth()
  const query = useSitter(userId)
  const profile = query.data
  useDocumentTitle(profile ? shortName(profile) : 'Sitter')

  const choice = readChoice(search)
  const sitter = profile?.sitterProfile
  const services = sitter?.sitterServices ?? []
  const pets = user?.pets ?? []
  const takes = (type: (typeof pets)[number]['type']) => services.some((service) => service.petTypes.includes(type))
  const pet = pets.find((item) => item.id === choice.pet) ?? pets.find((item) => takes(item.type)) ?? pets[0]
  // Before there is a pet, all of the care can be looked at.
  const suitable = pet ? services.filter((service) => service.petTypes.includes(pet.type)) : services
  const service = suitable.find((item) => item.type === choice.service) ?? suitable[0]
  const isSelf = user?.id === userId
  const canBook = !isSelf && service != null
  const free = useFreeVisit(sitter?.id, canBook ? service : undefined, choice)

  const backTo = `${paths.sitters}?${choiceParams(search)}`
  if (query.isLoading) return <Skeleton height="28rem" radius="var(--radius-photo)" />
  if (!profile || !sitter) {
    return query.error instanceof ApiError && query.error.status === 404 ? (
      <EmptyState
        title="This sitter isn’t taking bookings"
        description="They may have paused their profile. Others may be free on your dates."
        action={<ButtonLink to={backTo}>Find a sitter</ButtonLink>}
      />
    ) : (
      <ErrorState message="We couldn’t load this sitter." onRetry={() => void query.refetch()} />
    )
  }

  const name = firstName(profile, 'This sitter')
  const { visit } = free
  const price = service ? priceLabel(service, visit, sitter.timezone) : null
  const page = paths.sitter(userId)
  const update = (changes: Record<string, string | number | null>) =>
    setSearch((current) => withParams(current, changes), { replace: true, preventScrollReset: true })

  if (search.get('step') === 'review' && canBook && pet && price) {
    if (free.query.isLoading) return <Skeleton height="18rem" />
    if (visit) {
      return (
        <RequestReview
          sitter={profile}
          service={service}
          pet={pet}
          visit={visit}
          price={price}
          backTo={`${page}?${withParams(search, { step: null })}`}
        />
      )
    }
  }

  // Spells out the defaults, so the next step is about exactly this visit.
  const planned = service
    ? withParams(search, {
        pet: pet?.id ?? null,
        service: service.type,
        date: free.day,
        time: service.serviceType.overnight ? free.dropOff : choice.time,
        nights: service.serviceType.overnight ? choice.nights : null,
      })
    : search
  const here = `${page}?${planned}`

  function goOn() {
    if (!user) void navigate(paths.loginThen(here))
    else if (!pet) void navigate(paths.petNewThen(here))
    else void navigate({ pathname: page, search: withParams(planned, { step: 'review' }).toString() })
  }

  const stats = [
    profile.repeatOwners > 0
      ? { value: profile.repeatOwners, label: profile.repeatOwners === 1 ? 'owner came back' : 'owners came back' }
      : null,
    profile.completedVisits > 0
      ? { value: profile.completedVisits, label: profile.completedVisits === 1 ? 'finished visit' : 'finished visits' }
      : null,
    sitter.experienceYears == null ? null : { value: yearsLabel(sitter.experienceYears), label: 'with pets' },
  ].filter((stat) => stat != null)

  const unitShort = service?.serviceType.overnight ? (visit ? ' total' : ' a night') : ''
  return (
    <div className={layout.flow}>
      <div className={styles.back}>
        <BackLink to={backTo}>
          <span>All sitters</span>
        </BackLink>
      </div>
      <PhotoGallery sitter={profile} name={name} />
      <div className={styles.page}>
        <div className={styles.intro}>
          <div className={styles.person}>
            <Avatar src={profile.picture} alt="" fallback={initials(profile)} size="lg" />
            <div>
              <Heading level={1} className={styles.name}>
                {shortName(profile)}
              </Heading>
              <RatingSummary average={profile.averageRating} count={profile.reviewCount} place={sitter.city} />
            </div>
          </div>
          {stats.length > 0 ? (
            <dl className={styles.stats}>
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dt>{stat.label}</dt>
                  <dd>{stat.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          <section>
            <Heading level={2}>About {name}</Heading>
            <Text relaxed className={styles.bio}>
              {sitter.description || `${name} hasn’t written about themselves yet.`}
            </Text>
          </section>
        </div>
        <div className={styles.booking}>
          {isSelf ? (
            <section className={styles.self}>
              <Heading level={2}>This is how owners see you</Heading>
              <Text tone="secondary">Photos of pets in your care are the first thing they look at.</Text>
              <ButtonLink to={paths.sitterProfile}>Edit your profile</ButtonLink>
            </section>
          ) : services.length === 0 ? (
            <EmptyState title="No services listed" description={`${name} doesn’t offer any care right now.`} />
          ) : (
            <BookingCard
              ref={card}
              sitterName={name}
              services={services}
              service={service}
              pets={pets}
              pet={pet}
              choice={choice}
              free={free}
              price={price}
              onChange={update}
            >
              {service ? (
                <div className={styles.ask}>
                  <Button size="lg" fullWidth disabled={!visit} onClick={goOn}>
                    {user && !pet ? `Add a pet to ask ${name}` : `Ask ${name}`}
                  </Button>
                  <Text size="sm" tone="secondary">
                    {user ? '' : 'You’ll sign in first. '}Nothing is booked until {name} accepts.
                  </Text>
                </div>
              ) : null}
            </BookingCard>
          )}
        </div>
        <div className={styles.rest}>
          {services.length > 0 ? (
            <section>
              <Heading level={2}>What {name} offers</Heading>
              <ul className={styles.offers}>
                {services.map((item) => (
                  <li key={item.id}>
                    <ServiceIcon type={item.serviceType} size={26} />
                    <div>
                      <strong>
                        {item.serviceType.name}
                        {item.durationMin ? `, ${lengthLabel(item.durationMin)}` : ''}
                      </strong>
                      <span>For: {item.petTypes.map((type) => petTypeLabel[type].toLowerCase()).join(', ')}</span>
                      {item.description ? <span>{item.description}</span> : null}
                    </div>
                    <p>
                      <strong>{money(item.price)}</strong>
                      <span>{servicePriceUnit(item.serviceType)}</span>
                    </p>
                  </li>
                ))}
              </ul>
              {sitter.givesMedication ? <Text className={styles.medication}>{name} can give medication.</Text> : null}
            </section>
          ) : null}
          <ReviewList userId={profile.id} />
        </div>
      </div>
      {canBook && price ? (
        <div className={styles.bar}>
          <ActionBar
            title={`${price.amount}${unitShort}`}
            detail={choice.date && visit ? visitLabel(visit.start, visit.end) : service.serviceType.name}
          >
            {choice.date && visit ? (
              <Button onClick={goOn}>{user && !pet ? 'Add a pet' : `Ask ${name}`}</Button>
            ) : (
              <Button
                onClick={() => {
                  card.current?.scrollIntoView({ block: 'start' })
                  card.current?.focus({ preventScroll: true })
                }}
              >
                Choose dates
              </Button>
            )}
          </ActionBar>
        </div>
      ) : null}
    </div>
  )
}
