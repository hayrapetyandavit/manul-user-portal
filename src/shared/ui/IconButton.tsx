import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cx } from '@/shared/lib/cx'
import styles from './IconButton.module.css'

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string
  size?: 'sm' | 'md'
  children: ReactNode
}

export function IconButton({ label, size = 'md', className, children, type = 'button', ...props }: IconButtonProps) {
  return (
    <button type={type} className={cx(styles.btn, size === 'sm' && styles.sm, className)} aria-label={label} {...props}>
      {children}
    </button>
  )
}
