import { useState } from 'react'
import { Star } from 'lucide-react'
import { formatDate } from '@/shared/lib/format'
import { Button, ErrorState, Heading, Skeleton, Text } from '@/shared/ui'
import { useSitterReviews } from './api'
import { RatingStars } from './rating-stars'
import styles from './reviews.module.css'

const FIRST = 6

export function ReviewList({ userId }: { userId: number }) {
  const query = useSitterReviews(userId)
  const [showAll, setShowAll] = useState(false)

  if (query.isLoading) return <Skeleton height="10rem" />
  if (query.isError || !query.data) {
    return <ErrorState message="We couldn’t load reviews." onRetry={() => void query.refetch()} />
  }

  const { reviews, averageRating, reviewCount } = query.data
  if (reviews.length === 0 || averageRating == null) {
    return (
      <section className={styles.section}>
        <Heading level={2}>No reviews yet</Heading>
        <Text tone="secondary">Owners can write one after a finished visit.</Text>
      </section>
    )
  }

  const shown = showAll ? reviews : reviews.slice(0, FIRST)
  return (
    <section className={styles.section}>
      <Heading level={2} className={styles.title}>
        <Star size={24} className={styles.filled} aria-hidden="true" />
        {averageRating.toFixed(1)} from {reviewCount === 1 ? '1 review' : `${reviewCount} reviews`}
      </Heading>
      <ul className={styles.list}>
        {shown.map((review) => (
          <li key={review.id} className={styles.review}>
            <div className={styles.about}>
              <strong>
                {review.pet.name}, {review.pet.breed}
              </strong>
              <span>{formatDate(review.createdAt, 'MMMM yyyy')}</span>
            </div>
            <RatingStars value={review.rating} />
            {review.comment ? <p className={styles.comment}>{review.comment}</p> : null}
          </li>
        ))}
      </ul>
      {shown.length < reviews.length ? (
        <div className={styles.all}>
          <Button variant="secondary" onClick={() => setShowAll(true)}>
            Show all {reviews.length} reviews
          </Button>
        </div>
      ) : null}
    </section>
  )
}
