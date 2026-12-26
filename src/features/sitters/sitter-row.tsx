import { Link } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import type { Visit } from '@/features/availability/free-times'
import { RatingSummary } from '@/features/reviews'
import { cx } from '@/shared/lib/cx'
import { initials, shortName } from '@/shared/lib/format'
import type { SitterListing } from '@/shared/types/api'
import { Avatar, Heading } from '@/shared/ui'
import buttonStyles from '@/shared/ui/Button.module.css'
import { SitterCover } from './sitter-cover'
import { SitterFacts } from './sitter-facts'
import { cheapestPrice } from './sitter-price'
import styles from './sitter-row.module.css'

type SitterRowProps = {
  sitter: SitterListing
  visit: Visit | null
  /** The planned visit, carried on to the sitter's page. */
  search: URLSearchParams
}

/** One search result. The name is the link, and the whole row opens it. */
export function SitterRow({ sitter, visit, search }: SitterRowProps) {
  const price = cheapestPrice(sitter, visit)
  const { city, description, photos } = sitter.sitterProfile
  return (
    <article className={styles.row}>
      <div className={cx(styles.pictures, photos.length > 2 && styles.mosaic)}>
        <SitterCover sitter={sitter} />
        {photos.length > 2 ? (
          <>
            <SitterCover sitter={sitter} index={1} className={styles.extra} />
            <SitterCover sitter={sitter} index={2} className={styles.extra} />
          </>
        ) : null}
      </div>
      <div className={styles.copy}>
        <div className={styles.person}>
          <span className={styles.face}>
            <Avatar src={sitter.picture} alt="" fallback={initials(sitter)} />
          </span>
          <div className={styles.names}>
            <Heading level={2} className={styles.name}>
              <Link to={{ pathname: paths.sitter(sitter.id), search: search.toString() }} className={styles.link}>
                {shortName(sitter)}
              </Link>
            </Heading>
            <RatingSummary average={sitter.averageRating} count={sitter.reviewCount} place={city} />
          </div>
        </div>
        {description ? <p className={styles.bio}>{description}</p> : null}
        <SitterFacts sitter={sitter} />
        {sitter.latestComment ? <p className={styles.quote}>“{sitter.latestComment}”</p> : null}
      </div>
      <div className={styles.end}>
        {price ? (
          <p className={styles.price}>
            <strong>
              {price.from ? <span>from </span> : null}
              {price.amount}
            </strong>{' '}
            {price.unit}
          </p>
        ) : null}
        <span className={cx(buttonStyles.btn, buttonStyles.primary, buttonStyles.md, styles.open)} aria-hidden="true">
          See profile
        </span>
      </div>
    </article>
  )
}
