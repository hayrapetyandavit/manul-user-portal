import { PetPhoto } from '@/features/pets/pet-photo'
import { initials } from '@/shared/lib/format'
import type { Booking } from '@/shared/types/api'
import { Avatar } from '@/shared/ui'
import styles from './booking-picture.module.css'
import type { BookingParty } from './transitions'

/** The pet, with the person on the other side of the booking. */
export function BookingPicture({ booking, party }: { booking: Booking; party: BookingParty | null }) {
  const other = party === 'sitter' ? booking.owner : booking.sitterProfile?.user
  return (
    <span className={styles.picture}>
      <PetPhoto pet={booking.pet} className={styles.pet} iconSize={36} eager />
      {other ? (
        <span className={styles.face}>
          <Avatar src={other.picture} alt="" fallback={initials(other)} />
        </span>
      ) : null}
    </span>
  )
}
