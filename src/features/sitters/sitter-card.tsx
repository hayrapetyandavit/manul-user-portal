import { Link } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import type { Visit } from '@/features/availability/free-times'
import { RatingSummary } from '@/features/reviews'
import { fullName, initials } from '@/shared/lib/format'
import type { SitterListing } from '@/shared/types/api'
import { Avatar, Card, Heading, Text } from '@/shared/ui'
import { cheapestPrice } from './sitter-price'
import styles from './sitters.module.css'

type SitterCardProps = {
  sitter: SitterListing
  visit: Visit | null
  /** The planned visit, carried on to the sitter's page. */
  search: URLSearchParams
  selected?: boolean
  /** Shows the sitter beside the list instead of opening their page. */
  onSelect?: () => void
}

export function SitterCard({ sitter, visit, search, selected = false, onSelect }: SitterCardProps) {
  const price = cheapestPrice(sitter, visit)
  const { city, description } = sitter.sitterProfile
  const body = (
    <Card interactive className={styles.card}>
      <Avatar src={sitter.picture} alt="" fallback={initials(sitter)} />
      <div className={styles.cardCopy}>
        <Heading level={2}>{fullName(sitter)}</Heading>
        <RatingSummary average={sitter.averageRating} count={sitter.reviewCount} />
        {city ? (
          <Text size="sm" tone="secondary">
            {city}
          </Text>
        ) : null}
      </div>
      {price ? (
        <div className={styles.price}>
          <strong>
            {price.from ? <span className={styles.from}>from </span> : null}
            {price.amount}
          </strong>
          <Text size="xs" tone="secondary">
            {price.unit}
          </Text>
        </div>
      ) : null}
      {description ? <p className={styles.bio}>{description}</p> : null}
    </Card>
  )

  return onSelect ? (
    <button type="button" className={styles.cardButton} aria-pressed={selected} onClick={onSelect}>
      {body}
    </button>
  ) : (
    <Link to={{ pathname: paths.sitter(sitter.id), search: search.toString() }} className={styles.cardButton}>
      {body}
    </Link>
  )
}
