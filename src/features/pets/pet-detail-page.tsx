import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import { ApiError } from '@/shared/api/http'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { petAge } from '@/shared/lib/format'
import { coatLabel, genderLabel, healthLabel, petTypeLabel, temperamentLabel } from '@/shared/lib/labels'
import {
  Button,
  ButtonLink,
  ConfirmDialog,
  DescriptionList,
  ErrorState,
  PageHeader,
  Skeleton,
  useToast,
} from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useDeletePet, usePet } from './api'

export function PetDetailPage() {
  const params = useParams()
  const petId = Number(params.petId)
  const navigate = useNavigate()
  const { push } = useToast()
  const petQuery = usePet(petId)
  const deletePet = useDeletePet()
  const [confirming, setConfirming] = useState(false)
  const pet = petQuery.data
  useDocumentTitle(pet?.name ?? 'Pet')

  if (petQuery.isLoading) return <Skeleton height="18rem" />
  if (petQuery.isError || !pet) {
    return <ErrorState message="We couldn’t load this pet." onRetry={() => void petQuery.refetch()} />
  }

  return (
    <div className={`${layout.stack} ${layout.narrow}`}>
      <PageHeader
        title={pet.name}
        description={`${petTypeLabel[pet.type]} · ${pet.breed}`}
        actions={
          <>
            <ButtonLink to={paths.petEdit(pet.id)} variant="secondary">
              Edit
            </ButtonLink>
            <Button variant="danger" onClick={() => setConfirming(true)}>
              Delete
            </Button>
          </>
        }
      />
      <DescriptionList
        items={[
          { label: 'Age', value: petAge(pet.birthDate) },
          { label: 'Gender', value: genderLabel[pet.gender] },
          { label: 'Coat', value: coatLabel[pet.coat] },
          { label: 'Weight', value: `${Number(pet.weightKg)} kg` },
          { label: 'Health', value: healthLabel[pet.generalHealth] },
          { label: 'Temperament', value: temperamentLabel[pet.temperament] },
          { label: 'Neutered or spayed', value: pet.neuteredSpayed ? 'Yes' : 'No' },
          { label: 'About', value: pet.description || '—' },
          { label: 'Vet', value: [pet.vetName, pet.vetPhone, pet.vetAddress].filter(Boolean).join(' · ') || '—' },
        ]}
      />
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Delete ${pet.name}?`}
        description="This removes the pet profile. A pet with bookings can’t be deleted, including past and cancelled ones."
        confirmLabel="Delete pet"
        loading={deletePet.isPending}
        onConfirm={() => {
          deletePet.mutate(pet.id, {
            onSuccess: () => {
              push({ title: 'Pet deleted' })
              navigate(paths.pets)
            },
            onError: (error) => {
              setConfirming(false)
              push({
                title: 'Couldn’t delete pet',
                description: error instanceof ApiError ? error.message : undefined,
                tone: 'error',
              })
            },
          })
        }}
      />
    </div>
  )
}
