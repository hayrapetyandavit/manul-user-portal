import type { InputHTMLAttributes } from 'react'
import { cx } from '@/shared/lib/cx'
import styles from './controls.module.css'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean
}

export function Input({ invalid, className, ...props }: InputProps) {
  return (
    <input
      className={cx(styles.control, invalid && styles.invalid, className)}
      aria-invalid={invalid || undefined}
      {...props}
    />
  )
}
