import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import type { Visit } from '@/features/availability/free-times'
import { useCreateBooking } from '@/features/bookings/api'
import { ApiError } from '@/shared/api/http'
import { blankToUndefined, dayLabel, firstName, fullName, timeLabel } from '@/shared/lib/format'
import type { Pet, PublicUser, SitterService } from '@/shared/types/api'
import { ActionBar, Alert, BackLink, Button, Card, DescriptionList, Field, Heading, Text, Textarea, useToast } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'

type RequestReviewProps = {
  sitter: PublicUser
  sitterProfileId: number
  service: SitterService
  pet: Pet
  visit: Visit
  price: { amount: string; unit: string }
  backTo: string
}

export function RequestReview({ sitter, sitterProfileId, service, pet, visit, price, backTo }: RequestReviewProps) {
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
        sitterProfileId,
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
      <Heading level={1} ref={heading} tabIndex={-1}>
        Check and send
      </Heading>
      <Card>
        <DescriptionList
          items={[
            { label: 'Care', value: service.serviceType.name },
            { label: 'Sitter', value: fullName(sitter, 'This sitter') },
            { label: 'Pet', value: pet.name },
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
      <ActionBar title={price.amount} detail={price.unit}>
        <Button loading={createBooking.isPending} onClick={() => void send()}>
          Send request
        </Button>
      </ActionBar>
    </div>
  )
}
