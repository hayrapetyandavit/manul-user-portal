import { Star } from 'lucide-react'
import { Skeleton, Text } from '@/shared/ui'
import { useReviews } from './api'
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
      <Text size="sm" tone="secondary">
        No reviews yet
      </Text>
    )
  }

  return (
    <div className={styles.summary}>
      <Star size={16} className={styles.filled} aria-hidden="true" />
      <Text size="sm" weight="bold">
        <span className="visually-hidden">Rated </span>
        {average.toFixed(1)}
      </Text>
      <Text size="sm" tone="secondary">
        {count === 1 ? '1 review' : `${count} reviews`}
      </Text>
    </div>
  )
}
