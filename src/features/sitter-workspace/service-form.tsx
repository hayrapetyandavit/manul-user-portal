import { zodResolver } from '@hookform/resolvers/zod'
import { useId } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { applyApiErrors } from '@/shared/lib/form-errors'
import {
  optionsFrom,
  PET_TYPES,
  petTypeLabel,
  SERVICE_TYPES,
  servicePriceUnit,
  serviceTypeHint,
  serviceTypeLabel,
} from '@/shared/lib/labels'
import type { ServiceType } from '@/shared/types/api'
import { Alert, Button, ChipToggleGroup, Dialog, DialogActions, Field, Input, RadioCardGroup, Textarea } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useCreateSitterService, useUpdateSitterService } from './api'
import { serviceSchema, type ServiceFormValues } from './service-schema'

type ServiceFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  serviceId?: number
  initialValues?: ServiceFormValues
  takenTypes: ServiceType[]
  onSaved?: () => void
  onDraft?: (values: ServiceFormValues) => void
}

export function ServiceFormDialog({
  open,
  onOpenChange,
  serviceId,
  initialValues,
  takenTypes,
  onSaved,
  onDraft,
}: ServiceFormDialogProps) {
  const id = useId()
  const createService = useCreateSitterService()
  const updateService = useUpdateSitterService()
  const form = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: initialValues ?? { type: 'WALKING', petTypes: ['DOG'], price: '', durationMin: '', description: '' },
  })

  const type = useWatch({ control: form.control, name: 'type' })
  const editingType = initialValues?.type
  const options = SERVICE_TYPES.map((type) => ({
    value: type,
    label: serviceTypeLabel[type],
    description: serviceTypeHint[type],
    disabled: takenTypes.includes(type) && type !== editingType,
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
          <Controller
            control={form.control}
            name="type"
            render={({ field }) => (
              <RadioCardGroup
                name={`${id}-type`}
                label="Service type"
                value={field.value}
                onChange={(value) => field.onChange(value as ServiceFormValues['type'])}
                options={options}
              />
            )}
          />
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
          <Field label="Price (USD)" htmlFor={`${id}-price`} hint={`Charged ${servicePriceUnit[type]}.`} error={form.formState.errors.price?.message}>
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
