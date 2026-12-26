import { Link } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import type { Visit } from '@/features/availability/free-times'
import { RatingSummary } from '@/features/reviews'
import { initials, shortName } from '@/shared/lib/format'
import type { SitterListing } from '@/shared/types/api'
import { Avatar } from '@/shared/ui'
import { SitterCover } from './sitter-cover'
import { SitterFacts } from './sitter-facts'
import { cheapestPrice } from './sitter-price'
import styles from './sitter-tile.module.css'

/** A sitter in a grid: a pet they look after first, then their face. */
export function SitterTile({ sitter, visit = null, search }: { sitter: SitterListing; visit?: Visit | null; search?: URLSearchParams }) {
  const price = cheapestPrice(sitter, visit)
  return (
    <Link to={{ pathname: paths.sitter(sitter.id), search: search?.toString() }} className={styles.tile}>
      <span className={styles.picture}>
        <SitterCover sitter={sitter} className={styles.cover} />
        <span className={styles.face}>
          <Avatar src={sitter.picture} alt="" fallback={initials(sitter)} />
        </span>
      </span>
      <span className={styles.top}>
        <strong className={styles.name}>{shortName(sitter)}</strong>
        <RatingSummary average={sitter.averageRating} count={sitter.reviewCount} short />
      </span>
      {sitter.sitterProfile.description ? <span className={styles.bio}>{sitter.sitterProfile.description}</span> : null}
      <SitterFacts sitter={sitter} short />
      {price ? (
        <span className={styles.price}>
          {price.from ? 'from ' : ''}
          <strong>{price.amount}</strong> {price.unit}
        </span>
      ) : null}
    </Link>
  )
}
