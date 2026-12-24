import { Link } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import { petAge } from '@/shared/lib/format'
import { genderLabel, petTypeLabel } from '@/shared/lib/labels'
import type { Pet } from '@/shared/types/api'
import { Badge, Card, Heading, Text } from '@/shared/ui'
import styles from './pets.module.css'

export function PetCard({ pet }: { pet: Pet }) {
  return (
    <Link to={paths.pet(pet.id)} className={styles.cardLink}>
      <Card interactive>
        <div className={styles.cardTop}>
          <Heading level={3}>{pet.name}</Heading>
          <Badge tone="primary">{petTypeLabel[pet.type]}</Badge>
        </div>
        <Text tone="secondary" size="sm">
          {pet.breed} · {petAge(pet.birthDate)} · {genderLabel[pet.gender]}
        </Text>
      </Card>
    </Link>
  )
}
