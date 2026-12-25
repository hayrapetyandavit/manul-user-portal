import type { ReactNode } from 'react'
import styles from './ActionBar.module.css'

/** Keeps the next step in reach: sticks to the bottom of the screen while its page scrolls. */
export function ActionBar({ title, detail, children }: { title: ReactNode; detail?: ReactNode; children: ReactNode }) {
  return (
    <div className={styles.bar}>
      <div className={styles.copy} aria-live="polite">
        <span className={styles.title}>{title}</span>
        {detail ? <span className={styles.detail}>{detail}</span> : null}
      </div>
      {children}
    </div>
  )
}
