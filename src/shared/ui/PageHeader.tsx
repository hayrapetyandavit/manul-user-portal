import type { ReactNode } from 'react'
import { Heading } from './Heading'
import { Text } from './Text'
import styles from './layout.module.css'

type PageHeaderProps = {
  title: string
  description?: string
  actions?: ReactNode
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <header className={styles.pageHeader}>
      <div className={styles.pageCopy}>
        <Heading level={1}>{title}</Heading>
        {description ? (
          <Text tone="secondary" relaxed>
            {description}
          </Text>
        ) : null}
      </div>
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </header>
  )
}
