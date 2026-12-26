import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import type { Visit } from '@/features/availability/free-times'
import { useCreateBooking } from '@/features/bookings/api'
import { PetPhoto } from '@/features/pets/pet-photo'
import { ApiError } from '@/shared/api/http'
import { blankToUndefined, dayLabel, firstName, initials, petAge, shortName, timeLabel } from '@/shared/lib/format'
import type { Pet, SitterListing, SitterService } from '@/shared/types/api'
import { ActionBar, Alert, Avatar, BackLink, Button, Card, DescriptionList, Field, Heading, Text, Textarea, useToast } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import styles from './request-review.module.css'

type RequestReviewProps = {
  sitter: SitterListing
  service: SitterService
  pet: Pet
  visit: Visit
  price: { amount: string; unit: string }
  backTo: string
}

export function RequestReview({ sitter, service, pet, visit, price, backTo }: RequestReviewProps) {
  const navigate = useNavigate()
  const { push } = useToast()
  const createBooking = useCreateBooking()
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const name = firstName(sitter, 'this sitter')
  const { start, end } = visit

  // The page swaps in place, so tell screen readers and the keyboard where they are.
  useEffect(() => heading.current?.focus({ preventScroll: true }), [])

  async function send() {
    setError(null)
    try {
      const booking = await createBooking.mutateAsync({
        petId: pet.id,
        sitterProfileId: sitter.sitterProfile.id,
        sitterServiceId: service.id,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        ownerNotes: blankToUndefined(note),
      })
      navigate(paths.bookingSent(booking.id), { replace: true })
    } catch (cause) {
      const message = cause instanceof ApiError ? cause.message : 'Check your connection and try again.'
      // Someone else got there first. The refreshed free times may close this step, so say it in a toast.
      if (cause instanceof ApiError && cause.status === 409) {
        push({ title: 'That time was just taken', description: message, tone: 'error' })
      } else setError(message)
    }
  }

  return (
    <div className={`${layout.stack} ${layout.narrow} ${layout.flow}`}>
      <BackLink to={backTo}>Change</BackLink>
      <div className={styles.header}>
        <PetPhoto pet={pet} className={styles.pet} iconSize={36} />
        <span className={styles.face}>
          <Avatar src={sitter.picture} alt="" fallback={initials(sitter)} />
        </span>
        <div>
          <Heading level={1} ref={heading} tabIndex={-1}>
            Ask {shortName(sitter, 'this sitter')}
          </Heading>
          <Text tone="secondary">
            For {pet.name}, {pet.breed}, {petAge(pet.birthDate)}
          </Text>
        </div>
      </div>
      <Card>
        <DescriptionList
          items={[
            { label: 'Care', value: service.serviceType.name },
            { label: service.serviceType.overnight ? 'Drop-off' : 'Starts', value: `${dayLabel(start)}, ${timeLabel(start)}` },
            { label: service.serviceType.overnight ? 'Pick-up' : 'Ends', value: `${dayLabel(end)}, ${timeLabel(end)}` },
          ]}
        />
      </Card>
      <Field label={`Note to ${name}`} htmlFor="request-note" hint="Optional. Keys, routines, anything they should know.">
        <Textarea id="request-note" value={note} onChange={(event) => setNote(event.target.value)} />
      </Field>
      <Card className={layout.tight}>
        <Heading level={2}>{name} will also see</Heading>
        <Text>
          {pet.name}’s profile, with health, temperament and vet details, and your name and email.
        </Text>
        {pet.description ? <Text tone="secondary">{pet.description}</Text> : null}
      </Card>
      {error ? (
        <Alert tone="error" title="The request wasn’t sent">
          {error}
        </Alert>
      ) : null}
      <Text size="sm" tone="secondary">
        Nothing is booked until {name} accepts. You can cancel until the visit starts.
      </Text>
      <ActionBar title={price.amount} detail={price.unit}>
        <Button loading={createBooking.isPending} onClick={() => void send()}>
          Send request
        </Button>
      </ActionBar>
    </div>
  )
}
