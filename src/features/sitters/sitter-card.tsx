import { Link } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import { RatingSummary } from '@/features/reviews'
import { fullName, initials, money } from '@/shared/lib/format'
import { petTypeLabel, serviceTypeLabel } from '@/shared/lib/labels'
import type { SitterListing } from '@/shared/types/api'
import { Avatar, Badge, Card, Heading, Text } from '@/shared/ui'
import styles from './sitters.module.css'

export function SitterCard({ sitter }: { sitter: SitterListing }) {
  const services = sitter.sitterProfile.sitterServices
  const lowest = services.reduce<number | null>((min, service) => {
    const price = Number(service.price)
    if (Number.isNaN(price)) return min
    return min == null || price < min ? price : min
  }, null)

  return (
    <Link to={paths.sitter(sitter.id)} className={styles.cardLink}>
      <Card interactive className={styles.cardBody}>
        <div className={styles.identity}>
          <Avatar src={sitter.picture} alt="" fallback={initials(sitter)} />
          <div className={styles.identityCopy}>
            <Heading level={3}>{fullName(sitter)}</Heading>
            <RatingSummary userId={sitter.id} compact />
          </div>
        </div>
        <Text size="sm" tone="secondary">
          {sitter.sitterProfile.experienceYears
            ? `${sitter.sitterProfile.experienceYears} years of experience`
            : 'Experience not listed'}
          {lowest != null ? ` · from ${money(lowest)}` : ''}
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
