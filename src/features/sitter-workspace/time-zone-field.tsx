import type { InputHTMLAttributes, Ref } from 'react'
import { timeZoneOptions } from '@/shared/lib/time-zone'
import { Field, Input } from '@/shared/ui'

type TimeZoneFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string
  error?: string
  ref?: Ref<HTMLInputElement>
}

export function TimeZoneField({ id, error, ...input }: TimeZoneFieldProps) {
  return (
    <Field label="Timezone" htmlFor={id} hint="Your weekly hours follow this timezone. Type a city to search." error={error}>
      <Input id={id} list={`${id}-options`} autoComplete="off" invalid={Boolean(error)} {...input} />
      <datalist id={`${id}-options`}>
        {timeZoneOptions().map((zone) => (
          <option key={zone} value={zone} />
        ))}
      </datalist>
    </Field>
  )
}
