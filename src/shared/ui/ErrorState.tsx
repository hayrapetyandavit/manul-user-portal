import { AlertCircle } from 'lucide-react'
import { Button } from './Button'
import { Heading } from './Heading'
import { Text } from './Text'
import styles from './layout.module.css'

type ErrorStateProps = {
  title?: string
  message: string
  onRetry?: () => void
}

export function ErrorState({ title = 'Something went wrong', message, onRetry }: ErrorStateProps) {
  return (
    <div className={styles.state} role="alert">
      <span className={styles.icon}>
        <AlertCircle size={20} aria-hidden="true" />
      </span>
      <Heading level={3}>{title}</Heading>
      <Text tone="secondary" size="sm">
        {message}
      </Text>
      {onRetry ? (
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  )
}
