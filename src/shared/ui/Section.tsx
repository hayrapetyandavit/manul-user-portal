import type { ReactNode } from 'react'
import { Heading } from './Heading'
import styles from './layout.module.css'

type SectionProps = {
  title?: string
  action?: ReactNode
  children: ReactNode
}

export function Section({ title, action, children }: SectionProps) {
  return (
    <section className={styles.section}>
      {title ? (
        <div className={styles.sectionHeader}>
          <Heading level={2}>{title}</Heading>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  )
}
