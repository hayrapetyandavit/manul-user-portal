import { useMemo, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { horizonRange, usePublicAvailability } from '@/features/availability/api'
import { AvailabilitySummary } from '@/features/availability/availability-summary'
import { CreateBookingDialog } from '@/features/bookings/create-booking-dialog'
import { useAuth } from '@/features/auth/use-auth'
import { ReviewList, UserRating } from '@/features/reviews'
import { cx } from '@/shared/lib/cx'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { experienceLabel, fullName, initials, money, toDateTimeLocal } from '@/shared/lib/format'
import { petTypeLabel, servicePriceUnit, serviceTypeLabel } from '@/shared/lib/labels'
import { Avatar, Badge, Button, Card, EmptyState, ErrorState, Field, Heading, Section, Select, Skeleton, Text } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { usePublicUser } from './api'
import styles from './sitters.module.css'

/** Search passes the visit in the URL, which anyone can edit. */
function toInputValue(value: string | null) {
  return value && !Number.isNaN(Date.parse(value)) ? toDateTimeLocal(new Date(value).toISOString()) : ''
}

export function SitterPublicPage() {
  const params = useParams()
  const userId = Number(params.userId)
  const [search] = useSearchParams()
  const { user } = useAuth()
  const query = usePublicUser(userId)
  const horizon = useMemo(() => horizonRange(), [])
  const [bookingOpen, setBookingOpen] = useState(false)
  const profile = query.data
  const [pickedServiceId, setPickedServiceId] = useState('')
  const services = profile?.sitterProfile?.sitterServices ?? []
  const shownService = services.find((service) => String(service.id) === pickedServiceId) ?? services[0]
  const availabilityQuery = usePublicAvailability({
    sitterProfileId: profile?.sitterProfile?.id,
    sitterServiceId: shownService?.id,
    range: horizon,
  })
  useDocumentTitle(profile ? fullName(profile) : 'Sitter')

  if (query.isLoading) return <Skeleton height="18rem" />
  if (query.isError || !profile) {
    return <ErrorState message="We couldn’t find this person." onRetry={() => void query.refetch()} />
  }

  const sitter = profile.sitterProfile
  const isSelf = user?.id === profile.id

  return (
    <div className={cx(layout.split, styles.withBookBar)}>
      <div className={layout.stack}>
        <div className={styles.hero}>
          <Avatar src={profile.picture} alt="" fallback={initials(profile)} size="lg" />
          <div className={layout.stack}>
            <Heading level={1}>{fullName(profile)}</Heading>
            <UserRating userId={profile.id} />
            <Text tone="secondary">
              {sitter?.city ? `${sitter.city} · ` : ''}
              {experienceLabel(sitter?.experienceYears)}
            </Text>
          </div>
        </div>
        <Section title="About">
          <Text relaxed>{sitter?.description || 'This sitter hasn’t written a bio yet.'}</Text>
        </Section>
        <Section title="Services">
          {!sitter || sitter.sitterServices.length === 0 ? (
            <EmptyState title="No services listed" description="This profile doesn’t offer bookable services yet." />
          ) : (
            <div className={layout.grid}>
              {sitter.sitterServices.map((service) => (
                <Card key={service.id} className={styles.service}>
                  <div className={layout.between}>
                    <Heading level={3}>{serviceTypeLabel[service.type]}</Heading>
                    <Text weight="semibold">{money(service.price)} {servicePriceUnit[service.type]}</Text>
                  </div>
                  <div className={styles.badges}>
                    {service.petTypes.map((type) => (
                      <Badge key={type}>{petTypeLabel[type]}</Badge>
                    ))}
                    {service.durationMin ? <Badge tone="neutral">{service.durationMin} min</Badge> : null}
                  </div>
                  {service.description ? (
                    <Text size="sm" tone="secondary">
                      {service.description}
                    </Text>
                  ) : null}
                </Card>
              ))}
            </div>
          )}
        </Section>
        {shownService ? (
          <Section title="Availability">
            {services.length > 1 ? (
              <Field label="Service" htmlFor="availability-service">
                <Select
                  id="availability-service"
                  value={String(shownService.id)}
                  onValueChange={setPickedServiceId}
                  options={services.map((service) => ({ value: String(service.id), label: serviceTypeLabel[service.type] }))}
                />
              </Field>
            ) : null}
            {availabilityQuery.isLoading ? (
              <Skeleton height="6rem" />
            ) : availabilityQuery.isError || !availabilityQuery.data ? (
              <ErrorState message="We couldn’t load availability." onRetry={() => void availabilityQuery.refetch()} />
            ) : (
              <AvailabilitySummary key={shownService.id} availability={availabilityQuery.data} />
            )}
          </Section>
        ) : null}
        <Section title="Reviews">
          <ReviewList userId={profile.id} />
        </Section>
      </div>
      <Card className={styles.bookBar}>
        <div className={layout.stack}>
          <Heading level={3}>Book {fullName(profile, 'this sitter')}</Heading>
          <Text size="sm" tone="secondary" className={styles.bookHint}>
            Pick a service, then one of your pets that matches it. The price comes from the service.
          </Text>
          <Button disabled={!sitter || sitter.sitterServices.length === 0 || isSelf} onClick={() => setBookingOpen(true)}>
            {isSelf ? 'This is you' : 'Request booking'}
          </Button>
        </div>
      </Card>
      {sitter ? (
        <CreateBookingDialog
          open={bookingOpen}
          onOpenChange={setBookingOpen}
          sitterProfileId={sitter.id}
          services={sitter.sitterServices}
          startTime={toInputValue(search.get('startTime'))}
          endTime={toInputValue(search.get('endTime'))}
        />
      ) : null}
    </div>
  )
}
