import type { HTMLAttributes } from 'react'
import { cx } from '@/shared/lib/cx'
import styles from './Card.module.css'

type CardProps = HTMLAttributes<HTMLDivElement> & {
  padded?: boolean
  interactive?: boolean
}

export function Card({ padded = true, interactive = false, className, ...props }: CardProps) {
  return (
    <div className={cx(styles.card, padded && styles.pad, interactive && styles.interactive, className)} {...props} />
  )
}
