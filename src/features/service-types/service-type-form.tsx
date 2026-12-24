import { zodResolver } from '@hookform/resolvers/zod'
import { useId } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { applyApiErrors } from '@/shared/lib/form-errors'
import type { ServiceType } from '@/shared/types/api'
import { Alert, Button, Checkbox, Dialog, DialogActions, Field, Input, Textarea } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useCreateServiceType, useUpdateServiceType } from './api'

const schema = z.object({
  code: z
    .string()
    .trim()
    .max(50, 'Keep the code under 50 characters')
    .regex(/^[A-Z][A-Z0-9_]*$/, 'Start with a letter and use only A–Z, 0–9 and underscores'),
  name: z.string().trim().min(1, 'Name is required').max(60, 'Keep the name under 60 characters'),
  description: z.string().trim().max(200, 'Keep the description under 200 characters'),
  overnight: z.boolean(),
  sortOrder: z
    .string()
    .trim()
    .refine((value) => /^\d+$/.test(value) && Number(value) <= 10000, 'Use a whole number from 0 to 10000'),
})

type ServiceTypeFormDialogProps = {
  onClose: () => void
  onSaved: () => void
  /** Leave out to add a type. */
  serviceType?: ServiceType
  nextSortOrder: number
}

export function ServiceTypeFormDialog({ onClose, onSaved, serviceType, nextSortOrder }: ServiceTypeFormDialogProps) {
  const id = useId()
  const createType = useCreateServiceType()
  const updateType = useUpdateServiceType()
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      code: serviceType?.code ?? '',
      name: serviceType?.name ?? '',
      description: serviceType?.description ?? '',
      overnight: serviceType?.overnight ?? false,
      sortOrder: String(serviceType?.sortOrder ?? nextSortOrder),
    },
  })
  const errors = form.formState.errors

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={serviceType ? 'Edit service type' : 'Add service type'}
      description={
        serviceType
          ? 'A new name also shows on existing services and bookings.'
          : 'Sitters can offer it as soon as you save.'
      }
    >
      <form
        className={layout.form}
        noValidate
        onSubmit={form.handleSubmit(async ({ code, name, description, overnight, sortOrder }) => {
          const input = { name, description: description || null, sortOrder: Number(sortOrder) }
          try {
            if (serviceType) await updateType.mutateAsync({ code: serviceType.code, input })
            else await createType.mutateAsync({ ...input, code, overnight })
            onSaved()
            onClose()
          } catch (error) {
            applyApiErrors(error, form.setError, ['code', 'name', 'description', 'sortOrder'])
          }
        })}
      >
        {errors.root?.message ? <Alert tone="error">{errors.root.message}</Alert> : null}
        <Field label="Name" htmlFor={`${id}-name`} error={errors.name?.message}>
          <Input id={`${id}-name`} invalid={Boolean(errors.name)} {...form.register('name')} />
        </Field>
        <Field label="Code" htmlFor={`${id}-code`} hint="For example DOG_GROOMING. It can’t be changed later." error={errors.code?.message}>
          <Input id={`${id}-code`} readOnly={Boolean(serviceType)} invalid={Boolean(errors.code)} {...form.register('code')} />
        </Field>
        <Field label="Description" htmlFor={`${id}-description`} error={errors.description?.message}>
          <Textarea id={`${id}-description`} {...form.register('description')} />
        </Field>
        <Field label="Position" htmlFor={`${id}-order`} hint="Lower numbers come first." error={errors.sortOrder?.message}>
          <Input id={`${id}-order`} inputMode="numeric" invalid={Boolean(errors.sortOrder)} {...form.register('sortOrder')} />
        </Field>
        <Controller
          control={form.control}
          name="overnight"
          render={({ field }) => (
            <Checkbox
              id={`${id}-overnight`}
              label="Overnight stay"
              hint="Charged per night, and ignores weekly hours. It can’t be changed later."
              checked={field.value}
              onCheckedChange={field.onChange}
              disabled={Boolean(serviceType)}
            />
          )}
        />
        <DialogActions>
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={form.formState.isSubmitting}>
            Save type
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
