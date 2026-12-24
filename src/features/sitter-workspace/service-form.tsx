import { zodResolver } from '@hookform/resolvers/zod'
import { useId } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useServiceTypes } from '@/features/service-types'
import { applyApiErrors } from '@/shared/lib/form-errors'
import {
  optionsFrom,
  PET_TYPES,
  petTypeLabel,
  servicePriceUnit,
} from '@/shared/lib/labels'
import type { ServiceType } from '@/shared/types/api'
import { Alert, Button, ChipToggleGroup, Dialog, DialogActions, ErrorState, Field, Input, RadioCardGroup, Skeleton, Textarea } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useCreateSitterService, useUpdateSitterService } from './api'
import { serviceSchema, type ServiceFormValues } from './service-schema'

type ServiceFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  serviceId?: number
  initialValues?: ServiceFormValues
  /** The saved type of the edited service, which stays selectable after it is deactivated. */
  currentType?: ServiceType
  takenTypes: string[]
  onSaved?: () => void
  onDraft?: (values: ServiceFormValues) => void
}

export function ServiceFormDialog({
  open,
  onOpenChange,
  serviceId,
  initialValues,
  currentType,
  takenTypes,
  onSaved,
  onDraft,
}: ServiceFormDialogProps) {
  const id = useId()
  const createService = useCreateSitterService()
  const updateService = useUpdateSitterService()
  const form = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: initialValues ?? { type: '', petTypes: ['DOG'], price: '', durationMin: '', description: '' },
  })

  const type = useWatch({ control: form.control, name: 'type' })
  const editingType = initialValues?.type
  const typesQuery = useServiceTypes()
  const activeTypes = typesQuery.data ?? []
  const types =
    currentType && !activeTypes.some((item) => item.code === currentType.code) ? [currentType, ...activeTypes] : activeTypes
  const selectedType = types.find((item) => item.code === type)
  const options = types.map((item) => ({
    value: item.code,
    label: item.name,
    description: item.description ?? undefined,
    disabled: takenTypes.includes(item.code) && item.code !== editingType,
  }))

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={serviceId ? 'Edit service' : 'Add service'}
      description="You can offer each service type once."
    >
      <form
        className={layout.form}
        onSubmit={form.handleSubmit(async (values) => {
          const input = {
            type: values.type,
            petTypes: values.petTypes,
            price: Number(values.price),
            durationMin: values.durationMin.trim() ? Number(values.durationMin) : undefined,
            description: values.description.trim(),
          }
          try {
            if (onDraft) {
              onDraft(values)
              onOpenChange(false)
              return
            }
            if (serviceId) await updateService.mutateAsync({ id: serviceId, input })
            else await createService.mutateAsync(input)
            onSaved?.()
            onOpenChange(false)
          } catch (error) {
            applyApiErrors(error, form.setError, ['type', 'price', 'durationMin', 'description'])
          }
        })}
      >
        {form.formState.errors.root?.message ? <Alert tone="error">{form.formState.errors.root.message}</Alert> : null}
        <Field label="Type" error={form.formState.errors.type?.message}>
          {typesQuery.isLoading ? (
            <Skeleton height="6rem" />
          ) : typesQuery.isError ? (
            <ErrorState message="We couldn’t load the service types." onRetry={() => void typesQuery.refetch()} />
          ) : (
            <Controller
              control={form.control}
              name="type"
              render={({ field }) => (
                <RadioCardGroup
                  name={`${id}-type`}
                  label="Service type"
                  value={field.value}
                  onChange={field.onChange}
                  options={options}
                />
              )}
            />
          )}
        </Field>
        <Field label="Pets you accept" error={form.formState.errors.petTypes?.message}>
          <Controller
            control={form.control}
            name="petTypes"
            render={({ field }) => (
              <ChipToggleGroup
                label="Pet types"
                options={optionsFrom(PET_TYPES, petTypeLabel)}
                value={field.value}
                onChange={(value) => field.onChange(value as ServiceFormValues['petTypes'])}
              />
            )}
          />
        </Field>
        <div className={layout.columns}>
          <Field label="Price (USD)" htmlFor={`${id}-price`} hint={selectedType ? `Charged ${servicePriceUnit(selectedType)}.` : undefined} error={form.formState.errors.price?.message}>
            <Input id={`${id}-price`} inputMode="decimal" invalid={Boolean(form.formState.errors.price)} {...form.register('price')} />
          </Field>
          <Field label="Duration (minutes)" htmlFor={`${id}-duration`} hint="Optional. Minimum 15." error={form.formState.errors.durationMin?.message}>
            <Input id={`${id}-duration`} inputMode="numeric" {...form.register('durationMin')} />
          </Field>
        </div>
        <Field label="Description" htmlFor={`${id}-description`} error={form.formState.errors.description?.message}>
          <Textarea id={`${id}-description`} {...form.register('description')} />
        </Field>
        <DialogActions>
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" loading={form.formState.isSubmitting}>
            Save service
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
