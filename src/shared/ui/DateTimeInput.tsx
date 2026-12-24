import type { InputHTMLAttributes } from 'react'
import { Input } from './Input'

type DateTimeInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  invalid?: boolean
  kind?: 'date' | 'datetime-local'
}

export function DateTimeInput({ kind = 'datetime-local', ...props }: DateTimeInputProps) {
  return <Input type={kind} {...props} />
}
