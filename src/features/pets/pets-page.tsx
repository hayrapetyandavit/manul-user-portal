import { PawPrint, Plus } from 'lucide-react'
import { paths } from '@/app/router/paths'
import { useAuth } from '@/features/auth/use-auth'
import { useBookings } from '@/features/bookings'
import { byStart, isUpcoming } from '@/features/bookings/booking-lists'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { ButtonLink, EmptyState, PageHeader, Skeleton } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { PetCard } from './pet-card'
import styles from './pets-page.module.css'

export function PetsPage() {
  const { user, isLoading } = useAuth()
  useDocumentTitle('Pets')
  const pets = user?.pets ?? []
  const upcoming = (useBookings().data ?? [])
    .filter((booking) => booking.ownerId === user?.id && isUpcoming(booking))
    .sort(byStart)

  return (
    <div className={layout.stack}>
      <PageHeader
        title="Pets"
        description="Profiles sitters see when you book them."
        actions={
          <ButtonLink to={paths.petNew} icon={<Plus size={16} />}>
            Add pet
          </ButtonLink>
        }
      />
      {isLoading ? (
        <div className={layout.grid}>
          <Skeleton height="7rem" />
          <Skeleton height="7rem" />
        </div>
      ) : pets.length === 0 ? (
        <EmptyState
          icon={<PawPrint size={20} />}
          title="No pets yet"
          description="Add a pet before you can request a booking."
          action={
            <ButtonLink to={paths.petNew} icon={<Plus size={16} />}>
              Add pet
            </ButtonLink>
          }
        />
      ) : (
        <div className={styles.pets}>
          {pets.map((pet) => (
            <PetCard key={pet.id} pet={pet} next={upcoming.find((booking) => booking.petId === pet.id)} />
          ))}
        </div>
      )}
    </div>
  )
}
