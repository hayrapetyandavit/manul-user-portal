import { ServiceIcon } from '@/features/service-types'
import { money } from '@/shared/lib/format'
import { petTypeLabel } from '@/shared/lib/labels'
import type { SitterService } from '@/shared/types/api'
import styles from './booking-card.module.css'
import { listedUnit } from './sitter-price'

/** One kind of care: what it is, who it's for and what it costs. */
export function CareSummary({ service }: { service: SitterService }) {
  return (
    <>
      <ServiceIcon type={service.serviceType} size={22} />
      <span className={styles.care}>
        <strong>{service.serviceType.name}</strong>
        <span className={styles.quiet}>
          For: {service.petTypes.map((type) => petTypeLabel[type].toLowerCase()).join(', ')}
        </span>
        {service.description ? <span className={styles.quiet}>{service.description}</span> : null}
      </span>
      <span className={styles.careCost}>
        <strong>{money(service.price)}</strong>
        <span className={styles.quiet}>{listedUnit(service)}</span>
      </span>
    </>
  )
}
