import { Link } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import { RatingSummary } from '@/features/reviews'
import { experienceLabel, fullName, initials, money } from '@/shared/lib/format'
import { petTypeLabel, servicePriceUnit, serviceTypeLabel } from '@/shared/lib/labels'
import type { SitterListing, SitterService, VisitTimes } from '@/shared/types/api'
import { Avatar, Badge, Card, Heading, Text } from '@/shared/ui'
import styles from './sitters.module.css'

export function SitterCard({ sitter, visit }: { sitter: SitterListing; visit: VisitTimes | null }) {
  const services = sitter.sitterProfile.sitterServices
  const cheapest = services.reduce<SitterService | null>(
    (min, service) => (min == null || Number(service.price) < Number(min.price) ? service : min),
    null,
  )

  return (
    <Link to={{ pathname: paths.sitter(sitter.id), search: visit ? `?${new URLSearchParams(visit)}` : '' }} className={styles.cardLink}>
      <Card interactive className={styles.cardBody}>
        <div className={styles.identity}>
          <Avatar src={sitter.picture} alt="" fallback={initials(sitter)} />
          <div className={styles.identityCopy}>
            <Heading level={3}>{fullName(sitter)}</Heading>
            <RatingSummary average={sitter.averageRating} count={sitter.reviewCount} />
          </div>
        </div>
        <Text size="sm" tone="secondary">
          {sitter.sitterProfile.city ? `${sitter.sitterProfile.city} · ` : ''}
          {experienceLabel(sitter.sitterProfile.experienceYears)}
          {cheapest ? ` · from ${money(cheapest.price)} ${servicePriceUnit[cheapest.type]}` : ''}
        </Text>
        <div className={styles.badges}>
          {services.length === 0 ? <Badge>No services yet</Badge> : null}
          {services.map((service) => (
            <Badge key={service.id} tone="primary">
              {serviceTypeLabel[service.type]}
            </Badge>
          ))}
          {[...new Set(services.flatMap((service) => service.petTypes))].map((type) => (
            <Badge key={type}>{petTypeLabel[type]}</Badge>
          ))}
        </div>
      </Card>
    </Link>
  )
}
