import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import { ApiError } from '@/shared/api/http'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { petTypeLabel } from '@/shared/lib/labels'
import {
  Avatar,
  BackLink,
  Button,
  ButtonLink,
  Card,
  ConfirmDialog,
  DescriptionList,
  ErrorState,
  Heading,
  Section,
  Skeleton,
  Text,
  useToast,
} from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useDeletePet, usePet } from './api'
import { petCareItems } from './pet-care-items'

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
      <BackLink to={paths.pets}>Pets</BackLink>
      <div className={layout.media}>
        <Avatar alt="" fallback={pet.name.slice(0, 1).toUpperCase()} size="lg" tone="amber" />
        <div className={layout.mediaCopy}>
          <Heading level={1}>{pet.name}</Heading>
          <Text tone="secondary">
            {petTypeLabel[pet.type]}, {pet.breed}
          </Text>
        </div>
      </div>
      <div className={layout.formActions}>
        <ButtonLink to={`${paths.sitters}?pet=${pet.id}`}>Find a sitter</ButtonLink>
        <ButtonLink to={paths.petEdit(pet.id)} variant="secondary">
          Edit
        </ButtonLink>
      </div>
      <Section title="What sitters see">
        <Card>
          <DescriptionList items={petCareItems(pet)} />
        </Card>
      </Section>
      <div>
        <Button variant="dangerQuiet" onClick={() => setConfirming(true)}>
          Delete {pet.name}
        </Button>
      </div>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Delete ${pet.name}?`}
        description="This removes the pet profile. A pet with bookings can’t be deleted, including past and cancelled ones."
        cancelLabel="Keep"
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
