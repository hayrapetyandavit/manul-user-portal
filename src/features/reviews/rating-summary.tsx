import { Skeleton, Text } from '@/shared/ui'
import { useReviews } from './api'
import { RatingStars } from './rating-stars'
import styles from './reviews.module.css'

/** Loads one person's rating. In lists, pass the listed numbers to RatingSummary instead. */
export function UserRating({ userId }: { userId: number }) {
  const query = useReviews(userId)

  if (query.isLoading) return <Skeleton width="7rem" height="1rem" />
  if (query.isError || !query.data) return null

  return <RatingSummary average={query.data.averageRating} count={query.data.reviewCount} />
}

export function RatingSummary({ average, count }: { average: number | null; count: number }) {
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
