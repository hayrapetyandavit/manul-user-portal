import { cx } from '@/shared/lib/cx'
import styles from './Spinner.module.css'

type SpinnerProps = {
  label?: string
  size?: 'md' | 'lg'
}

export function Spinner({ label = 'Loading', size = 'md' }: SpinnerProps) {
  return (
    <span className={styles.wrap} role="status" aria-live="polite">
      <span className={cx(styles.spinner, size === 'lg' && styles.lg)} aria-hidden="true" />
      <span>{label}</span>
    </span>
  )
}
