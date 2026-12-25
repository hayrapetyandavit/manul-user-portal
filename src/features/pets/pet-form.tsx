import { zodResolver } from '@hookform/resolvers/zod'
import { useId } from 'react'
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
  Checkbox,
  ChoiceList,
  DateTimeInput,
  Field,
  Input,
  Section,
  Select,
  Textarea,
} from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { emptyPetForm, petSchema, type PetFormValues } from './pet-schema'

type PetFormProps = {
  initialValues?: PetFormValues
  submitLabel: string
  onSubmit: (input: CreatePetInput) => Promise<void>
}

export function PetForm({ initialValues, submitLabel, onSubmit }: PetFormProps) {
  const id = useId()
  const form = useForm<PetFormValues>({
    resolver: zodResolver(petSchema),
    defaultValues: initialValues ?? emptyPetForm,
  })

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
      applyApiErrors(error, form.setError, ['name', 'type', 'breed', 'birthDate', 'weightKg'])
    }
  }

  const errors = form.formState.errors

  return (
    <form className={layout.stack} onSubmit={form.handleSubmit(handleSubmit)} noValidate>
      {errors.root?.message ? <Alert tone="error">{errors.root.message}</Alert> : null}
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
                  value={field.value}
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
                  value={field.value}
                  onChange={field.onChange}
                  options={optionsFrom(PET_GENDERS, genderLabel)}
                />
              )}
            />
          </Field>
        </Card>
      </Section>
      <Section title="Body and health">
        <Card className={layout.form}>
          <div className={layout.columns}>
            <Field label="Coat" htmlFor={`${id}-coat`} error={errors.coat?.message}>
              <Controller
                control={form.control}
                name="coat"
                render={({ field }) => (
                  <Select
                    id={`${id}-coat`}
                    value={field.value}
                    onValueChange={field.onChange}
                    options={optionsFrom(PET_COATS, coatLabel)}
                    invalid={Boolean(errors.coat)}
                  />
                )}
              />
            </Field>
            <Field label="Weight (kg)" htmlFor={`${id}-weight`} error={errors.weightKg?.message}>
              <Input
                id={`${id}-weight`}
                inputMode="decimal"
                invalid={Boolean(errors.weightKg)}
                {...form.register('weightKg')}
              />
            </Field>
          </div>
          <Field label="General health" htmlFor={`${id}-health`} error={errors.generalHealth?.message}>
            <Controller
              control={form.control}
              name="generalHealth"
              render={({ field }) => (
                <Select
                  id={`${id}-health`}
                  value={field.value}
                  onValueChange={field.onChange}
                  options={optionsFrom(PET_HEALTH, healthLabel)}
                  invalid={Boolean(errors.generalHealth)}
                />
              )}
            />
          </Field>
          <Controller
            control={form.control}
            name="neuteredSpayed"
            render={({ field }) => (
              <Checkbox
                id={`${id}-neutered`}
                label="Neutered or spayed"
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            )}
          />
        </Card>
      </Section>
      <Section title="Character">
        <Card className={layout.form}>
          <Field label="Temperament" htmlFor={`${id}-temperament`} error={errors.temperament?.message}>
            <Controller
              control={form.control}
              name="temperament"
              render={({ field }) => (
                <Select
                  id={`${id}-temperament`}
                  value={field.value}
                  onValueChange={field.onChange}
                  options={optionsFrom(PET_TEMPERAMENTS, temperamentLabel)}
                  invalid={Boolean(errors.temperament)}
                />
              )}
            />
          </Field>
          <Field label="About" htmlFor={`${id}-about`} hint="Habits, medication, or anything a sitter should know.">
            <Textarea id={`${id}-about`} {...form.register('description')} />
          </Field>
        </Card>
      </Section>
      <Section title="Vet">
        <Card className={layout.form}>
          <div className={layout.columns}>
            <Field label="Vet name" htmlFor={`${id}-vet`}>
              <Input id={`${id}-vet`} {...form.register('vetName')} />
            </Field>
            <Field label="Vet phone" htmlFor={`${id}-phone`}>
              <Input id={`${id}-phone`} {...form.register('vetPhone')} />
            </Field>
          </div>
          <Field label="Vet address" htmlFor={`${id}-address`}>
            <Input id={`${id}-address`} {...form.register('vetAddress')} />
          </Field>
        </Card>
      </Section>
      {errors.description?.message ||
      errors.vetName?.message ||
      errors.vetPhone?.message ||
      errors.vetAddress?.message ? (
        <Alert tone="error">
          {errors.description?.message ||
            errors.vetName?.message ||
            errors.vetPhone?.message ||
            errors.vetAddress?.message}
        </Alert>
      ) : null}
      <div>
        <Button type="submit" loading={form.formState.isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
