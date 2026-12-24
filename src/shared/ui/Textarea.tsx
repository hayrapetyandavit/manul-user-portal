import type { TextareaHTMLAttributes } from 'react'
import { cx } from '@/shared/lib/cx'
import styles from './controls.module.css'

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  invalid?: boolean
}

export function Textarea({ invalid, className, ...props }: TextareaProps) {
  return (
    <textarea
      className={cx(styles.control, styles.textarea, invalid && styles.invalid, className)}
      aria-invalid={invalid || undefined}
      {...props}
    />
  )
}
