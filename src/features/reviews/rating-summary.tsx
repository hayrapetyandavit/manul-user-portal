import { Star } from 'lucide-react'
import styles from './reviews.module.css'

type RatingSummaryProps = {
  average: number | null
  count: number
  /** '4.9 (38)' where space is tight. */
  short?: boolean
  place?: string | null
}

export function RatingSummary({ average, count, short = false, place }: RatingSummaryProps) {
  const rated = count > 0 && average != null
  return (
    <span className={styles.summary}>
      {rated ? (
        <span className={styles.rating}>
          <Star size={16} className={styles.filled} aria-hidden="true" />
          <span className="visually-hidden">Rated </span>
          <strong>{average.toFixed(1)}</strong>
          {short ? (
            <span>
              ({count}
              <span className="visually-hidden"> reviews</span>)
            </span>
          ) : (
            `(${count === 1 ? '1 review' : `${count} reviews`})`
          )}
        </span>
      ) : (
        <span>{short ? 'New' : 'No reviews yet'}</span>
      )}
      {place ? <span>{place}</span> : null}
    </span>
  )
}
