import type { ReactNode } from 'react'
import { Heading } from './Heading'
import { Text } from './Text'
import styles from './layout.module.css'

type EmptyStateProps = {
  icon?: ReactNode
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className={styles.state}>
      {icon ? <span className={styles.icon}>{icon}</span> : null}
      <Heading level={3}>{title}</Heading>
      <Text tone="secondary" size="sm">
        {description}
      </Text>
      {action}
    </div>
  )
}
