import { ImagePlus } from 'lucide-react'
import { ApiError } from '@/shared/api/http'
import type { Pet } from '@/shared/types/api'
import { Button, PhotoButton, useToast } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useRemovePetPhoto, useSetPetPhoto } from './api'

export function PetPhotoActions({ pet }: { pet: Pet }) {
  const setPhoto = useSetPetPhoto(pet.id)
  const removePhoto = useRemovePetPhoto(pet.id)
  const { push } = useToast()

  function fail(title: string) {
    return (error: unknown) =>
      push({
        title,
        description: error instanceof ApiError || error instanceof Error ? error.message : undefined,
        tone: 'error',
      })
  }

  return (
    <div className={layout.row}>
      <PhotoButton
        icon={<ImagePlus size={18} aria-hidden="true" />}
        busy={setPhoto.isPending}
        onPick={([file]) => {
          if (!file) return
          setPhoto.mutate(file, {
            onSuccess: () => push({ title: `${pet.name} looks great` }),
            onError: fail('Couldn’t save the photo'),
          })
        }}
      >
        {pet.photo ? 'Change photo' : 'Add a photo'}
      </PhotoButton>
      {pet.photo ? (
        <Button
          variant="ghost"
          size="sm"
          loading={removePhoto.isPending}
          onClick={() => removePhoto.mutate(undefined, { onError: fail('Couldn’t remove the photo') })}
        >
          Remove
        </Button>
      ) : null}
    </div>
  )
}
