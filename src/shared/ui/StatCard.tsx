import { Card } from './Card'
import { Text } from './Text'
import styles from './layout.module.css'

type StatCardProps = {
  label: string
  value: string
  hint?: string
}

export function StatCard({ label, value, hint }: StatCardProps) {
  return (
    <Card className={styles.stat}>
      <Text size="sm" tone="muted" weight="medium">
        {label}
      </Text>
      <p className={styles.statValue}>{value}</p>
      {hint ? (
        <Text size="sm" tone="secondary" className={styles.statHint}>
          {hint}
        </Text>
      ) : null}
    </Card>
  )
}
