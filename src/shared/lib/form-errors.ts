import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { ApiError } from '@/shared/api/http'

export function applyApiErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: Array<Path<T>>,
) {
  if (!(error instanceof ApiError)) {
    setError('root', { message: 'Something went wrong. Please try again.' })
    return
  }

  let matched = false
  for (const message of error.messages) {
    const lowered = message.toLowerCase()
    const field = fields.find((name) => lowered.includes(String(name).toLowerCase()))
    if (field) {
      setError(field, { message })
      matched = true
    }
  }

  if (!matched) {
    setError('root', { message: error.messages.join(' ') })
  }
}
