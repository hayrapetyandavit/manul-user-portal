import type { ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import { useAuth } from '@/features/auth/use-auth'
import { useBookings, useSittingRequests } from '@/features/bookings'
import { byStart, isUpcoming } from '@/features/bookings/booking-lists'
import { BookingRow } from '@/features/bookings/booking-row'
import { careLabel, daysAway, isOvernight, nearDay } from '@/features/bookings/visit-words'
import { PetCard } from '@/features/pets/pet-card'
import { PetPhoto } from '@/features/pets/pet-photo'
import { ServiceIcon, useServiceTypes } from '@/features/service-types'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { cx } from '@/shared/lib/cx'
import { dayLabel, firstName, initials, money, shortName, timeLabel } from '@/shared/lib/format'
import type { Booking, Pet } from '@/shared/types/api'
import { Avatar, Button, ButtonLink, Heading, PawHome, Section, Text } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import styles from './dashboard.module.css'
import { knownSitters, lookedAfter } from './known-sitters'

const COMING_UP_LIMIT = 4

export function DashboardPage() {
  const { user } = useAuth()
  const query = useBookings()
  const requests = useSittingRequests()
  const serviceTypes = useServiceTypes()
  useDocumentTitle('Home')

  const mine = (query.data ?? []).filter((booking) => booking.ownerId === user?.id)
  const upcoming = mine.filter((booking) => isUpcoming(booking)).sort(byStart)
  const next = upcoming.find((booking) => booking.status === 'ACCEPTED')
  const later = upcoming.filter((booking) => booking !== next)
  const known = knownSitters(mine)
  const pets = user?.pets ?? []

  return (
    <div className={styles.page}>
      {query.isLoading ? (
        <Hero busy />
      ) : query.isError ? (
        <Hero title="We couldn’t load your bookings">
          <Button variant="secondary" onClick={() => void query.refetch()}>
            Try again
          </Button>
        </Hero>
      ) : next ? (
        <NextVisit booking={next} />
      ) : pets.length > 0 ? (
        <Hero
          pet={pets.find((pet) => pet.photo) ?? pets[0]}
          title="No visits booked yet"
          text="Find someone who is free when you’re away."
        >
          <ButtonLink to={paths.sitters} variant="secondary">
            Find a sitter
          </ButtonLink>
        </Hero>
      ) : (
        <Hero title="Who are we looking after?" text="Add your first pet, then you can book a sitter.">
          <ButtonLink to={paths.petNew} variant="secondary">
            Add a pet
          </ButtonLink>
        </Hero>
      )}
      {requests.length > 0 ? (
        <Link to={paths.sitterToday} className={styles.notice}>
          {requests.length === 1 ? '1 sitting request to answer' : `${requests.length} sitting requests to answer`}
          <ChevronRight size={18} aria-hidden="true" />
        </Link>
      ) : null}
      {pets.length > 0 && serviceTypes.data?.length ? (
        <div className={styles.care}>
          <Section title="Book care">
            <div className={styles.tiles}>
              {serviceTypes.data.map((type) => (
                <Link key={type.code} to={`${paths.sitters}?service=${encodeURIComponent(type.code)}`} className={styles.tile}>
                  <span className={styles.tileIcon}>
                    <ServiceIcon type={type} size={26} />
                  </span>
                  {type.name}
                </Link>
              ))}
            </div>
          </Section>
        </div>
      ) : null}
      {later.length > 0 ? (
        <Section
          title={later.every((booking) => booking.status === 'PENDING') ? 'Waiting for a reply' : 'Coming up'}
          action={
            <Link to={paths.bookings} className={layout.underlined}>
              All bookings
            </Link>
          }
        >
          <div>
            {later.slice(0, COMING_UP_LIMIT).map((booking) => (
              <BookingRow key={booking.id} booking={booking} party="owner" />
            ))}
          </div>
        </Section>
      ) : null}
      {pets.length > 0 ? (
        <Section title="Your pets">
          <div className={styles.pets}>
            {pets.map((pet) => (
              <PetCard key={pet.id} pet={pet} next={upcoming.find((booking) => booking.petId === pet.id)} />
            ))}
          </div>
        </Section>
      ) : null}
      {known.length > 0 ? (
        <Section
          title="Sitters you know"
          action={
            <Link to={paths.sitters} className={layout.underlined}>
              Find someone new
            </Link>
          }
        >
          <ul className={layout.rows}>
            {known.map((visits) => (
              <KnownSitter key={visits[0]!.sitterProfile!.userId} visits={visits} />
            ))}
          </ul>
        </Section>
      ) : null}
    </div>
  )
}

function NextVisit({ booking }: { booking: Booking }) {
  const start = new Date(booking.startTime)
  const end = new Date(booking.endTime)
  const overnight = isOvernight(booking)
  const sitter = firstName(booking.sitterProfile?.user, 'your sitter')
  const { pet } = booking
  const started = start <= new Date()
  const day = nearDay(start)
  return (
    <Hero
      pet={pet}
      eyebrow={started ? 'Happening now' : `Next ${overnight ? 'stay' : 'visit'}, ${daysAway(start)}`}
      title={
        started ? `${pet.name} is with ${sitter}` : overnight ? `${pet.name} goes to ${sitter} ${day}` : `${pet.name} sees ${sitter} ${day}`
      }
      facts={[
        { label: overnight ? 'Drop-off' : 'Starts', value: `${dayLabel(start)}, ${timeLabel(start)}` },
        { label: overnight ? 'Pick-up' : 'Ends', value: `${dayLabel(end)}, ${timeLabel(end)}` },
        { label: 'Care', value: careLabel(booking) },
        { label: 'Total', value: money(booking.price) },
      ]}
    >
      <ButtonLink to={paths.booking(booking.id)} variant="secondary">
        View booking
      </ButtonLink>
      {booking.sitterProfile ? (
        <ButtonLink to={paths.sitter(booking.sitterProfile.userId)} className={styles.second}>
          {sitter}’s profile
        </ButtonLink>
      ) : null}
    </Hero>
  )
}

type HeroProps = {
  pet?: Pet
  eyebrow?: string
  title?: string
  text?: string
  facts?: { label: string; value: string }[]
  busy?: boolean
  children?: ReactNode
}

/** Dark in every state: on a phone, the top bar lies on it. */
function Hero({ pet, eyebrow, title, text, facts, busy = false, children }: HeroProps) {
  const photo = pet?.photo ? pet : null
  return (
    <section className={cx(styles.hero, photo && styles.withPhoto)} aria-busy={busy || undefined}>
      <div className={styles.copy}>
        <div className={styles.words}>
          {eyebrow ? <p className={styles.eyebrow}>{eyebrow}</p> : null}
          <Heading level={1} className={styles.title}>
            {title ?? <span className="visually-hidden">Loading your home page</span>}
          </Heading>
          {text ? <p>{text}</p> : null}
        </div>
        {facts ? (
          <dl className={styles.facts}>
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {children ? <div className={styles.actions}>{children}</div> : null}
      </div>
      <div className={styles.picture}>
        {photo ? <PetPhoto pet={photo} alt={photo.name} eager /> : <PawHome width={220} className={styles.mark} />}
      </div>
    </section>
  )
}

function KnownSitter({ visits }: { visits: Booking[] }) {
  const latest = visits[0]!
  const sitter = latest.sitterProfile!
  const search = new URLSearchParams({ pet: String(latest.petId) })
  if (latest.sitterService) search.set('service', latest.sitterService.type)
  return (
    <li className={styles.known}>
      <Avatar src={sitter.user.picture} alt="" fallback={initials(sitter.user)} />
      <div className={layout.mediaCopy}>
        <Text weight="semibold">{shortName(sitter.user, 'Your sitter')}</Text>
        <Text size="sm" tone="secondary">
          {lookedAfter(visits)}
        </Text>
      </div>
      <ButtonLink to={`${paths.sitter(sitter.userId)}?${search}`} variant="secondary" size="sm">
        Book {firstName(sitter.user, 'again')}
      </ButtonLink>
    </li>
  )
}
