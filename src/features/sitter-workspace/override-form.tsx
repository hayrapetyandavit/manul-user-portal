import { zodResolver } from '@hookform/resolvers/zod'
import { useId } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { applyApiErrors } from '@/shared/lib/form-errors'
import { fromDateTimeLocal } from '@/shared/lib/format'
import { deviceTimeZone } from '@/shared/lib/time-zone'
import { Alert, Button, DateTimeInput, Dialog, DialogActions, Field, RadioCardGroup } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useCreateDateOverride } from './api'

const overrideSchema = z
  .object({
    type: z.enum(['BLOCK', 'OPEN']),
    startTime: z.string().min(1, 'Choose a start'),
    endTime: z.string().min(1, 'Choose an end'),
  })
  .superRefine((values, ctx) => {
    if (!values.startTime || !values.endTime) return
    const start = new Date(values.startTime)
    const end = new Date(values.endTime)
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return
    if (end <= start) {
      ctx.addIssue({ code: 'custom', path: ['endTime'], message: 'End must be after the start' })
    }
    if (end <= new Date()) {
      ctx.addIssue({ code: 'custom', path: ['endTime'], message: 'End must be in the future' })
    }
  })

type OverrideFormValues = z.infer<typeof overrideSchema>

type OverrideFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved?: () => void
}

export function OverrideFormDialog({ open, onOpenChange, onSaved }: OverrideFormDialogProps) {
  const id = useId()
  const createOverride = useCreateDateOverride()
  const form = useForm<OverrideFormValues>({
    resolver: zodResolver(overrideSchema),
    defaultValues: { type: 'BLOCK', startTime: '', endTime: '' },
  })
  const errors = form.formState.errors

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Add a date change"
      description="Block time you can’t work, or open hours outside your weekly schedule."
    >
      <form
        className={layout.form}
        noValidate
        onSubmit={form.handleSubmit(async (values) => {
          try {
            await createOverride.mutateAsync({
              startTime: fromDateTimeLocal(values.startTime),
              endTime: fromDateTimeLocal(values.endTime),
              type: values.type,
            })
            onSaved?.()
            onOpenChange(false)
            form.reset()
          } catch (error) {
            applyApiErrors(error, form.setError, ['startTime', 'endTime'])
          }
        })}
      >
        {errors.root?.message ? <Alert tone="error">{errors.root.message}</Alert> : null}
        <Field label="What should this date do?" error={errors.type?.message}>
          <Controller
            control={form.control}
            name="type"
            render={({ field }) => (
              <RadioCardGroup
                name={`${id}-type`}
                label="Date change"
                value={field.value}
                onChange={(value) => field.onChange(value as OverrideFormValues['type'])}
                options={[
                  { value: 'BLOCK', label: 'Block time', description: 'Owners can’t book any service in this range.' },
                  { value: 'OPEN', label: 'Open extra hours', description: 'Adds time outside your weekly hours. Overnight stays ignore it.' },
                ]}
              />
            )}
          />
        </Field>
        <div className={layout.columns}>
          <Field label="Starts" htmlFor={`${id}-start`} error={errors.startTime?.message}>
            <DateTimeInput id={`${id}-start`} invalid={Boolean(errors.startTime)} {...form.register('startTime')} />
          </Field>
          <Field label="Ends" htmlFor={`${id}-end`} error={errors.endTime?.message} hint={`Your device time, ${deviceTimeZone()}.`}>
            <DateTimeInput id={`${id}-end`} invalid={Boolean(errors.endTime)} {...form.register('endTime')} />
          </Field>
        </div>
        <DialogActions>
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" loading={form.formState.isSubmitting}>
            Save date
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
