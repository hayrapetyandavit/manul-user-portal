import type { InputHTMLAttributes } from 'react'
import { Input } from './Input'

type NumberInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  invalid?: boolean
}

export function NumberInput(props: NumberInputProps) {
  return <Input type="number" inputMode="decimal" {...props} />
}
