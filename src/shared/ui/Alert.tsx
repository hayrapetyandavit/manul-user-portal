import type { ReactNode } from 'react'
import { cx } from '@/shared/lib/cx'
import styles from './Alert.module.css'

type AlertProps = {
  tone?: 'info' | 'success' | 'warning' | 'error'
  title?: string
  children: ReactNode
}

export function Alert({ tone = 'info', title, children }: AlertProps) {
  return (
    <div className={cx(styles.alert, styles[tone])} role={tone === 'error' ? 'alert' : 'status'}>
      {title ? <p className={styles.title}>{title}</p> : null}
      <div className={styles.body}>{children}</div>
    </div>
  )
}
