import { paths } from '@/app/router/paths'
import type { Visit } from '@/features/availability/free-times'
import { RatingSummary } from '@/features/reviews'
import { experienceLabel, firstName, fullName, initials } from '@/shared/lib/format'
import { petTypeLabel } from '@/shared/lib/labels'
import type { SitterListing } from '@/shared/types/api'
import { Avatar, ButtonLink, Card, Heading, Text } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { priceLabel } from './sitter-price'
import styles from './sitters.module.css'

export function SitterPreview({ sitter, visit, search }: { sitter: SitterListing; visit: Visit | null; search: URLSearchParams }) {
  const { sitterProfile } = sitter
  return (
    <Card className={styles.preview}>
      <div className={layout.media}>
        <Avatar src={sitter.picture} alt="" fallback={initials(sitter)} size="lg" />
        <div className={layout.mediaCopy}>
          <Heading level={2}>{fullName(sitter)}</Heading>
          <RatingSummary average={sitter.averageRating} count={sitter.reviewCount} />
          <Text size="sm" tone="secondary">
            {sitterProfile.city ? `${sitterProfile.city}. ` : ''}
            {experienceLabel(sitterProfile.experienceYears)}
          </Text>
        </div>
      </div>
      <Text relaxed>{sitterProfile.description || 'This sitter hasn’t written a bio yet.'}</Text>
      <ul className={styles.services}>
        {sitterProfile.sitterServices.map((service) => {
          const price = priceLabel(service, visit, sitterProfile.timezone)
          return (
            <li key={service.id} className={layout.between}>
              <div>
                <Text weight="bold">{service.serviceType.name}</Text>
                <Text size="sm" tone="secondary">
                  {service.petTypes.map((type) => petTypeLabel[type]).join(', ')}
                </Text>
              </div>
              <div className={styles.price}>
                <strong>{price.amount}</strong>
                <Text size="xs" tone="secondary">
                  {price.unit}
                </Text>
              </div>
            </li>
          )
        })}
      </ul>
      <ButtonLink to={`${paths.sitter(sitter.id)}?${search}`} fullWidth>
        See {firstName(sitter, 'this sitter')}’s free times
      </ButtonLink>
    </Card>
  )
}
