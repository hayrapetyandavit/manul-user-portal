import { zodResolver } from '@hookform/resolvers/zod'
import { useId } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { applyApiErrors } from '@/shared/lib/form-errors'
import { blankToUndefined, fromDateTimeLocal } from '@/shared/lib/format'
import { Alert, Button, DateTimeInput, Dialog, DialogActions, Field, RadioCardGroup, Textarea } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useCreateDateOverride } from './api'

const overrideSchema = z
  .object({
    kind: z.enum(['block', 'open']),
    startTime: z.string().min(1, 'Choose a start'),
    endTime: z.string().min(1, 'Choose an end'),
    reason: z.string().max(200, 'Keep the reason under 200 characters'),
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
    const maxStart = new Date()
    maxStart.setMonth(maxStart.getMonth() + 6)
    if (start > maxStart) {
      ctx.addIssue({ code: 'custom', path: ['startTime'], message: 'Start must be within 6 months' })
    }
    const maxEnd = new Date(start)
    maxEnd.setDate(maxEnd.getDate() + 90)
    if (end > maxEnd) {
      ctx.addIssue({ code: 'custom', path: ['endTime'], message: 'An override can last at most 90 days' })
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
    defaultValues: { kind: 'block', startTime: '', endTime: '', reason: '' },
  })
  const errors = form.formState.errors

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Add a date change"
      description="Block time you can’t work, or open hours outside your weekly schedule. Only you see the reason."
    >
      <form
        className={layout.form}
        noValidate
        onSubmit={form.handleSubmit(async (values) => {
          try {
            await createOverride.mutateAsync({
              startTime: fromDateTimeLocal(values.startTime),
              endTime: fromDateTimeLocal(values.endTime),
              isAvailable: values.kind === 'open',
              reason: blankToUndefined(values.reason),
            })
            onSaved?.()
            onOpenChange(false)
            form.reset()
          } catch (error) {
            applyApiErrors(error, form.setError, ['startTime', 'endTime', 'reason'])
          }
        })}
      >
        {errors.root?.message ? <Alert tone="error">{errors.root.message}</Alert> : null}
        <Field label="What should this date do?" error={errors.kind?.message}>
          <Controller
            control={form.control}
            name="kind"
            render={({ field }) => (
              <RadioCardGroup
                name={`${id}-kind`}
                label="Date change"
                value={field.value}
                onChange={(value) => field.onChange(value as OverrideFormValues['kind'])}
                options={[
                  { value: 'block', label: 'Block time', description: 'Owners can’t book any service in this range.' },
                  { value: 'open', label: 'Open extra hours', description: 'Adds time outside your weekly hours.' },
                ]}
              />
            )}
          />
        </Field>
        <div className={layout.columns}>
          <Field label="Starts" htmlFor={`${id}-start`} error={errors.startTime?.message}>
            <DateTimeInput id={`${id}-start`} invalid={Boolean(errors.startTime)} {...form.register('startTime')} />
          </Field>
          <Field label="Ends" htmlFor={`${id}-end`} error={errors.endTime?.message} hint="Shown in your local time.">
            <DateTimeInput id={`${id}-end`} invalid={Boolean(errors.endTime)} {...form.register('endTime')} />
          </Field>
        </div>
        <Field label="Reason" htmlFor={`${id}-reason`} error={errors.reason?.message} hint="Private. Owners never see this.">
          <Textarea id={`${id}-reason`} {...form.register('reason')} />
        </Field>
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
