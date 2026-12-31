import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { toDateInput } from '@/shared/lib/format'
import { safeNext } from '@/shared/lib/safe-next'
import { BackLink, ErrorState, PageHeader, Skeleton, useToast } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useCreatePet, usePet, useUpdatePet } from './api'
import { PetForm } from './pet-form'
import type { PetFormValues } from './pet-schema'

export function PetFormPage() {
  const params = useParams()
  const petId = Number(params.petId)
  const isEdit = Number.isInteger(petId) && petId > 0
  const navigate = useNavigate()
  const [search] = useSearchParams()
  // Where someone was before they had to add a pet, such as a sitter they want to ask.
  const next = search.get('next')
  const { push } = useToast()
  const petQuery = usePet(isEdit ? petId : 0)
  const createPet = useCreatePet()
  const updatePet = useUpdatePet(petId)
  useDocumentTitle(isEdit ? 'Edit pet' : 'Add pet')

  if (isEdit && petQuery.isLoading) return <Skeleton height="16rem" />
  if (isEdit && (petQuery.isError || !petQuery.data)) {
    return <ErrorState message="We couldn’t load this pet." onRetry={() => void petQuery.refetch()} />
  }

  const pet = petQuery.data
  const initialValues: PetFormValues | undefined = pet
    ? {
        name: pet.name,
        type: pet.type,
        breed: pet.breed,
        birthDate: toDateInput(pet.birthDate),
        coat: pet.coat,
        weightKg: String(pet.weightKg),
        generalHealth: pet.generalHealth,
        temperament: pet.temperament,
        gender: pet.gender,
        neuteredSpayed: pet.neuteredSpayed,
        description: pet.description ?? '',
        vetName: pet.vetName ?? '',
        vetPhone: pet.vetPhone ?? '',
        vetAddress: pet.vetAddress ?? '',
      }
    : undefined

  return (
    <div className={`${layout.stack} ${layout.narrow}`}>
      <BackLink to={isEdit ? paths.pet(petId) : paths.pets}>{isEdit ? (pet?.name ?? 'Pet') : 'Pets'}</BackLink>
      <PageHeader
        title={isEdit ? `Edit ${pet?.name ?? 'pet'}` : 'Add a pet'}
        description="Sitters use this when deciding whether they can take the booking."
      />
      <PetForm
        key={pet?.id ?? 'new'}
        initialValues={initialValues}
        steps={!isEdit}
        submitLabel={isEdit ? 'Save changes' : 'Save pet'}
        onSubmit={async (input) => {
          if (isEdit) {
            await updatePet.mutateAsync(input)
            push({ title: 'Pet updated' })
            navigate(paths.pet(petId))
            return
          }
          const created = await createPet.mutateAsync(input)
          push({ title: 'Pet added' })
          navigate(next ? safeNext(next) : paths.pet(created.id))
        }}
      />
    </div>
  )
}
