import { Star } from 'lucide-react'
import styles from './reviews.module.css'

type RatingStarsProps = {
  value: number
  onChange?: (value: number) => void
  label?: string
}

export function RatingStars({ value, onChange, label = 'Rating' }: RatingStarsProps) {
  const interactive = Boolean(onChange)
  return (
    <div
      className={styles.stars}
      role={interactive ? 'radiogroup' : 'img'}
      aria-label={interactive ? label : `${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((score) => {
        const filled = score <= value
        const icon = <Star size={interactive ? 28 : 18} className={filled ? styles.filled : undefined} aria-hidden="true" />
        if (!interactive) {
          return (
            <span key={score} className={styles.star}>
              {icon}
            </span>
          )
        }
        return (
          <button
            key={score}
            type="button"
            className={styles.star}
            role="radio"
            aria-checked={value === score}
            aria-label={`${score} star${score === 1 ? '' : 's'}`}
            onClick={() => onChange?.(score)}
          >
            {icon}
          </button>
        )
      })}
    </div>
  )
}
