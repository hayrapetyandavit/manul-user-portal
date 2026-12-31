import { zodResolver } from '@hookform/resolvers/zod'
import { useId, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toIsoDate } from '@/shared/lib/format'
import { applyApiErrors } from '@/shared/lib/form-errors'
import {
  coatLabel,
  genderLabel,
  healthLabel,
  optionsFrom,
  PET_COATS,
  PET_GENDERS,
  PET_HEALTH,
  PET_TEMPERAMENTS,
  PET_TYPES,
  petTypeLabel,
  temperamentLabel,
} from '@/shared/lib/labels'
import type { CreatePetInput } from '@/shared/types/api'
import {
  Alert,
  Button,
  Card,
  ChoiceList,
  DateTimeInput,
  Field,
  Input,
  Section,
  Stepper,
  Textarea,
} from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import styles from './pet-form.module.css'
import { emptyPetForm, petSchema, petSteps, type PetFormValues } from './pet-schema'

type PetFormProps = {
  initialValues?: PetFormValues
  /** One part at a time, for a new pet. Changing one shows it all. */
  steps?: boolean
  submitLabel: string
  onSubmit: (input: CreatePetInput) => Promise<void>
}

export function PetForm({ initialValues, steps = false, submitLabel, onSubmit }: PetFormProps) {
  const id = useId()
  const [step, setStep] = useState(0)
  const top = useRef<HTMLFormElement>(null)
  const last = petSteps.length - 1
  const shows = (index: number) => !steps || step === index
  const form = useForm<PetFormValues>({
    resolver: zodResolver(petSchema),
    defaultValues: initialValues ?? emptyPetForm,
  })

  function goTo(index: number) {
    setStep(index)
    // The parts swap in place, so bring the start of the new one into view and focus.
    top.current?.scrollIntoView({ block: 'start' })
    top.current?.focus({ preventScroll: true })
  }

  async function goOn() {
    if (await form.trigger(petSteps[step]!.fields, { shouldFocus: true })) goTo(step + 1)
  }

  const showError: typeof form.setError = (name, error, options) => {
    form.setError(name, error, options)
    const index = petSteps.findIndex(({ fields }) => fields.some((field) => field === name))
    if (steps && index >= 0) goTo(index)
  }

  async function handleSubmit(values: PetFormValues) {
    try {
      await onSubmit({
        name: values.name.trim(),
        type: values.type,
        breed: values.breed.trim(),
        birthDate: toIsoDate(values.birthDate),
        coat: values.coat,
        weightKg: Number(values.weightKg),
        generalHealth: values.generalHealth,
        temperament: values.temperament,
        gender: values.gender,
        neuteredSpayed: values.neuteredSpayed,
        description: values.description.trim(),
        vetName: values.vetName.trim(),
        vetPhone: values.vetPhone.trim(),
        vetAddress: values.vetAddress.trim(),
      })
    } catch (error) {
      applyApiErrors(error, showError, ['name', 'type', 'breed', 'birthDate', 'weightKg'])
    }
  }

  const errors = form.formState.errors

  return (
    <form
      ref={top}
      tabIndex={-1}
      className={`${layout.stack} ${styles.form}`}
      aria-label={steps ? `${petSteps[step]!.title}, step ${step + 1} of ${petSteps.length}` : undefined}
      onSubmit={(event) => {
        if (!steps || step === last) return void form.handleSubmit(handleSubmit)(event)
        event.preventDefault()
        void goOn()
      }}
      noValidate
    >
      {steps ? <Stepper steps={petSteps.map(({ title }) => title)} current={step} /> : null}
      {errors.root?.message ? <Alert tone="error">{errors.root.message}</Alert> : null}
      {shows(0) ? (
        <Section title="Basics">
          <Card className={layout.form}>
            <Field label="Name" htmlFor={`${id}-name`} error={errors.name?.message}>
              <Input id={`${id}-name`} invalid={Boolean(errors.name)} {...form.register('name')} />
            </Field>
            <Field label="Kind of pet" error={errors.type?.message}>
              <Controller
                control={form.control}
                name="type"
                render={({ field }) => (
                  <ChoiceList
                    label="Kind of pet"
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    options={optionsFrom(PET_TYPES, petTypeLabel)}
                  />
                )}
              />
            </Field>
            <div className={layout.columns}>
              <Field label="Breed" htmlFor={`${id}-breed`} error={errors.breed?.message}>
                <Input id={`${id}-breed`} invalid={Boolean(errors.breed)} {...form.register('breed')} />
              </Field>
              <Field label="Birth date" htmlFor={`${id}-birth`} error={errors.birthDate?.message}>
                <DateTimeInput
                  id={`${id}-birth`}
                  kind="date"
                  invalid={Boolean(errors.birthDate)}
                  {...form.register('birthDate')}
                />
              </Field>
            </div>
            <Field label="Gender" error={errors.gender?.message}>
              <Controller
                control={form.control}
                name="gender"
                render={({ field }) => (
                  <ChoiceList
                    label="Gender"
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    options={optionsFrom(PET_GENDERS, genderLabel)}
                  />
                )}
              />
            </Field>
          </Card>
        </Section>
      ) : null}
      {shows(1) ? (
        <Section title="Health and character">
          <Card className={layout.form}>
            <Field label="Weight (kg)" htmlFor={`${id}-weight`} error={errors.weightKg?.message}>
              <Input
                id={`${id}-weight`}
                inputMode="decimal"
                invalid={Boolean(errors.weightKg)}
                {...form.register('weightKg')}
              />
            </Field>
            <Field label="Coat" error={errors.coat?.message}>
              <Controller
                control={form.control}
                name="coat"
                render={({ field }) => (
                  <ChoiceList
                    label="Coat"
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    options={optionsFrom(PET_COATS, coatLabel)}
                  />
                )}
              />
            </Field>
            <Field label="Neutered or spayed" error={errors.neuteredSpayed?.message}>
              <Controller
                control={form.control}
                name="neuteredSpayed"
                render={({ field }) => (
                  <ChoiceList
                    label="Neutered or spayed"
                    value={field.value == null ? '' : field.value ? 'yes' : 'no'}
                    onChange={(value) => field.onChange(value === 'yes')}
                    options={[
                      { value: 'yes', label: 'Yes' },
                      { value: 'no', label: 'No' },
                    ]}
                  />
                )}
              />
            </Field>
            <Field label="General health" error={errors.generalHealth?.message}>
              <Controller
                control={form.control}
                name="generalHealth"
                render={({ field }) => (
                  <ChoiceList
                    label="General health"
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    options={optionsFrom(PET_HEALTH, healthLabel)}
                  />
                )}
              />
            </Field>
            <Field label="Temperament" error={errors.temperament?.message}>
              <Controller
                control={form.control}
                name="temperament"
                render={({ field }) => (
                  <ChoiceList
                    label="Temperament"
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    options={optionsFrom(PET_TEMPERAMENTS, temperamentLabel)}
                  />
                )}
              />
            </Field>
          </Card>
        </Section>
      ) : null}
      {shows(2) ? (
        <Section title="Good to know (optional)">
          <Card className={layout.form}>
            <Field
              label="About"
              htmlFor={`${id}-about`}
              hint="Habits, medication, or anything a sitter should know."
              error={errors.description?.message}
            >
              <Textarea id={`${id}-about`} {...form.register('description')} />
            </Field>
            <div className={layout.columns}>
              <Field label="Vet name" htmlFor={`${id}-vet`} error={errors.vetName?.message}>
                <Input id={`${id}-vet`} {...form.register('vetName')} />
              </Field>
              <Field label="Vet phone" htmlFor={`${id}-phone`} error={errors.vetPhone?.message}>
                <Input id={`${id}-phone`} type="tel" {...form.register('vetPhone')} />
              </Field>
            </div>
            <Field label="Vet address" htmlFor={`${id}-address`} error={errors.vetAddress?.message}>
              <Input id={`${id}-address`} {...form.register('vetAddress')} />
            </Field>
          </Card>
        </Section>
      ) : null}
      <div className={layout.formActions}>
        {steps && step > 0 ? (
          <Button variant="secondary" onClick={() => goTo(step - 1)}>
            Back
          </Button>
        ) : null}
        <Button type="submit" loading={form.formState.isSubmitting}>
          {steps && step < last ? 'Continue' : submitLabel}
        </Button>
      </div>
    </form>
  )
}
