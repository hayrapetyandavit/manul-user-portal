import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useId, useMemo } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { paths } from '@/app/router/paths'
import { horizonRange, usePublicAvailability } from '@/features/availability/api'
import { AvailabilitySummary } from '@/features/availability/availability-summary'
import { describeRequest } from '@/features/availability/coverage'
import { useAuth } from '@/features/auth/use-auth'
import { ApiError } from '@/shared/api/http'
import { applyApiErrors } from '@/shared/lib/form-errors'
import { blankToUndefined, fromDateTimeLocal, money } from '@/shared/lib/format'
import { petTypeLabel, servicePriceUnit, serviceTypeLabel } from '@/shared/lib/labels'
import type { Booking, SitterService } from '@/shared/types/api'
import { visitPrice } from '@/shared/lib/visit-price'
import { Alert, Button, ButtonLink, DateTimeInput, Field, Select, Skeleton, Text, Textarea } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useCreateBooking } from './api'
import { createBookingSchema, type BookingFormValues } from './booking-schema'

type CreateBookingFormProps = {
  sitterProfileId?: number
  services?: SitterService[]
  startTime?: string
  endTime?: string
  onCreated: (booking: Booking) => void
}

function localStamp(date: Date) {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function CreateBookingForm({ sitterProfileId, services, startTime = '', endTime = '', onCreated }: CreateBookingFormProps) {
  const id = useId()
  const { user } = useAuth()
  const createBooking = useCreateBooking()
  const requireService = sitterProfileId != null
  const schema = useMemo(() => createBookingSchema(requireService), [requireService])
  const form = useForm<BookingFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { petId: '', sitterServiceId: '', startTime, endTime, ownerNotes: '' },
  })
  const serviceId = useWatch({ control: form.control, name: 'sitterServiceId' })
  const petId = useWatch({ control: form.control, name: 'petId' })
  const startValue = useWatch({ control: form.control, name: 'startTime' })
  const endValue = useWatch({ control: form.control, name: 'endTime' })
  const selectedService = services?.find((service) => String(service.id) === serviceId)
  const horizon = useMemo(() => horizonRange(), [])
  const visit = useMemo(() => {
    const start = new Date(startValue)
    const end = new Date(endValue)
    const maxEnd = new Date(start)
    maxEnd.setDate(maxEnd.getDate() + 7)
    return end > start && end <= maxEnd ? { start, end } : null
  }, [endValue, startValue])
  const visitInHorizon = visit != null && visit.start >= new Date(horizon.from) && visit.end <= new Date(horizon.to)
  const availabilityQuery = usePublicAvailability({
    sitterProfileId,
    sitterServiceId: selectedService?.id,
    range: horizon,
  })
  // Visits past the listed 30 days need their own lookup.
  const visitQuery = usePublicAvailability({
    sitterProfileId,
    sitterServiceId: selectedService?.id,
    range: visit && !visitInHorizon ? { from: visit.start.toISOString(), to: visit.end.toISOString() } : null,
  })
  const visitAvailability = visitInHorizon ? availabilityQuery.data : visitQuery.data
  const verdict =
    visit && visitAvailability ? describeRequest(visitAvailability.intervals, visit.start, visit.end) : null
  const pets = useMemo(() => {
    const all = user?.pets ?? []
    if (!selectedService) return all
    return all.filter((pet) => selectedService.petTypes.includes(pet.type))
  }, [selectedService, user?.pets])

  useEffect(() => {
    if (petId && !pets.some((pet) => String(pet.id) === petId)) {
      form.setValue('petId', '')
    }
  }, [form, petId, pets])

  const now = new Date()
  const maxStart = new Date(now)
  maxStart.setMonth(maxStart.getMonth() + 6)

  if (!user?.pets.length) {
    return (
      <div className={layout.stack}>
        <Alert tone="warning" title="Add a pet first">
          Bookings are always for one of your pets.
        </Alert>
        <ButtonLink to={paths.petNew} variant="secondary">
          Add pet
        </ButtonLink>
      </div>
    )
  }

  const timeZone = availabilityQuery.data?.timezone
  const price = selectedService && visit && timeZone ? visitPrice(selectedService, visit.start, visit.end, timeZone) : null
  const errors = form.formState.errors

  return (
    <form
      className={layout.form}
      noValidate
      onSubmit={form.handleSubmit(async (values) => {
        try {
          const booking = await createBooking.mutateAsync({
            petId: Number(values.petId),
            sitterProfileId,
            sitterServiceId: values.sitterServiceId ? Number(values.sitterServiceId) : undefined,
            startTime: fromDateTimeLocal(values.startTime),
            endTime: fromDateTimeLocal(values.endTime),
            ownerNotes: blankToUndefined(values.ownerNotes),
          })
          onCreated(booking)
        } catch (error) {
          if (error instanceof ApiError && error.status === 409) {
            form.setError('startTime', { message: error.message })
            return
          }
          applyApiErrors(error, form.setError, ['petId', 'startTime', 'endTime', 'ownerNotes'])
        }
      })}
    >
      {errors.root?.message ? <Alert tone="error">{errors.root.message}</Alert> : null}
      {requireService ? (
        <Field label="Service" htmlFor={`${id}-service`} error={errors.sitterServiceId?.message}>
          <Controller
            control={form.control}
            name="sitterServiceId"
            render={({ field }) => (
              <Select
                id={`${id}-service`}
                value={field.value}
                onValueChange={field.onChange}
                placeholder="Choose a service"
                invalid={Boolean(errors.sitterServiceId)}
                options={(services ?? []).map((service) => ({
                  value: String(service.id),
                  label: `${serviceTypeLabel[service.type]} · ${money(service.price)} ${servicePriceUnit[service.type]}`,
                }))}
              />
            )}
          />
        </Field>
      ) : (
        <Alert tone="info" title="Open request">
          This stays on your bookings. Sitters can’t browse open requests yet, so book a specific sitter when you want a reply.
        </Alert>
      )}
      {selectedService ? (
        <Text size="sm" tone="secondary">
          Accepts {selectedService.petTypes.map((type) => petTypeLabel[type]).join(', ')}. Price {money(selectedService.price)} {servicePriceUnit[selectedService.type]}.
        </Text>
      ) : null}
      <Field label="Pet" htmlFor={`${id}-pet`} error={errors.petId?.message}>
        {pets.length === 0 ? (
          <Alert tone="warning">None of your pets match this service.</Alert>
        ) : (
          <Controller
            control={form.control}
            name="petId"
            render={({ field }) => (
              <Select
                id={`${id}-pet`}
                value={field.value}
                onValueChange={field.onChange}
                placeholder="Choose a pet"
                invalid={Boolean(errors.petId)}
                options={pets.map((pet) => ({
                  value: String(pet.id),
                  label: `${pet.name} · ${petTypeLabel[pet.type]}`,
                }))}
              />
            )}
          />
        )}
      </Field>
      {selectedService ? (
        availabilityQuery.isLoading ? (
          <Skeleton height="4rem" />
        ) : availabilityQuery.isError ? (
          <Alert tone="warning" title="Free times unavailable">
            We couldn’t load this sitter’s schedule. You can still send the request.
          </Alert>
        ) : availabilityQuery.data ? (
          <AvailabilitySummary key={selectedService.id} availability={availabilityQuery.data} compact />
        ) : null
      ) : null}
      <div className={layout.columns}>
        <Field label="Starts" htmlFor={`${id}-start`} error={errors.startTime?.message}>
          <DateTimeInput
            id={`${id}-start`}
            min={localStamp(now)}
            max={localStamp(maxStart)}
            invalid={Boolean(errors.startTime)}
            {...form.register('startTime')}
          />
        </Field>
        <Field label="Ends" htmlFor={`${id}-end`} error={errors.endTime?.message} hint="At most 7 days after the start.">
          <DateTimeInput id={`${id}-end`} invalid={Boolean(errors.endTime)} {...form.register('endTime')} />
        </Field>
      </div>
      {verdict ? (
        <Alert tone={verdict.ok ? 'success' : 'warning'} title={verdict.title}>
          {verdict.detail}
        </Alert>
      ) : null}
      {price ? (
        <div className={layout.between}>
          <Text weight="semibold">Total</Text>
          <Text weight="semibold">
            {price.nights ? `${price.nights} ${price.nights === 1 ? 'night' : 'nights'} · ` : ''}
            {money(price.total)}
          </Text>
        </div>
      ) : null}
      <Field label="Notes for the sitter" htmlFor={`${id}-notes`}>
        <Textarea id={`${id}-notes`} {...form.register('ownerNotes')} />
      </Field>
      <div>
        <Button
          type="submit"
          loading={form.formState.isSubmitting}
          disabled={(requireService && pets.length === 0) || (verdict != null && !verdict.ok)}
        >
          Request booking
        </Button>
      </div>
    </form>
  )
}
