import { formatRelative } from '@/shared/lib/format'
import { Card, EmptyState, ErrorState, Skeleton, Text } from '@/shared/ui'
import { useReviews } from './api'
import { RatingStars } from './rating-stars'
import styles from './reviews.module.css'

export function ReviewList({ userId }: { userId: number }) {
  const query = useReviews(userId)

  if (query.isLoading) {
    return (
      <div className={styles.list}>
        <Skeleton height="5rem" />
        <Skeleton height="5rem" />
      </div>
    )
  }

  if (query.isError || !query.data) {
    return <ErrorState message="We couldn’t load reviews." onRetry={() => void query.refetch()} />
  }

  if (query.data.reviews.length === 0) {
    return <EmptyState title="No reviews yet" description="Reviews appear after a completed booking." />
  }

  return (
    <div className={styles.list}>
      {query.data.reviews.map((review) => (
        <Card key={review.id} className={styles.review}>
          <RatingStars value={review.rating} />
          {review.comment ? <Text>{review.comment}</Text> : <Text tone="muted">No written comment.</Text>}
          <Text size="xs" tone="muted">
            {formatRelative(review.createdAt)}
          </Text>
        </Card>
      ))}
    </div>
  )
}
