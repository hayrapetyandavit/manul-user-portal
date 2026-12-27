import { Link } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import { petStatus } from '@/features/bookings/visit-words'
import { petAge } from '@/shared/lib/format'
import type { Booking, Pet } from '@/shared/types/api'
import styles from './pet-card.module.css'
import { PetPhoto } from './pet-photo'

export function PetCard({ pet, next }: { pet: Pet; next: Booking | undefined }) {
  return (
    <Link to={paths.pet(pet.id)} className={styles.card}>
      <PetPhoto pet={pet} className={styles.photo} iconSize={48} />
      <span className={styles.copy}>
        <strong>{pet.name}</strong>
        <span>
          {pet.breed}, {petAge(pet.birthDate)}
        </span>
        <span className={styles.status}>{petStatus(next)}</span>
      </span>
    </Link>
  )
}
