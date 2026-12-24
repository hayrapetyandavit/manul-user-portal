import { Skeleton, Text } from '@/shared/ui'
import { useReviews } from './api'
import { RatingStars } from './rating-stars'
import styles from './reviews.module.css'

export function RatingSummary({ userId }: { userId: number }) {
  const query = useReviews(userId)

  if (query.isLoading) return <Skeleton width="7rem" height="1rem" />
  if (query.isError || !query.data) return null

  const average = query.data.averageRating
  const count = query.data.reviewCount
  if (!count || average == null) {
    return (
      <Text size="sm" tone="muted">
        No reviews yet
      </Text>
    )
  }

  return (
    <div className={styles.summary}>
      <RatingStars value={Math.round(average)} />
      <Text size="sm" weight="semibold">
        {average.toFixed(1)}
      </Text>
      <Text size="sm" tone="muted">
        ({count})
      </Text>
    </div>
  )
}
