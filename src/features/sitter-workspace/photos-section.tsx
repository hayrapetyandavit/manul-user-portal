import { useState } from 'react'
import { ImagePlus, Trash2 } from 'lucide-react'
import type { PhotoRef } from '@/shared/types/api'
import { ConfirmDialog, IconButton, Photo, PhotoButton, Section, Text, useToast } from '@/shared/ui'
import { useAddSitterPhoto, useDeleteSitterPhoto } from './api'
import styles from './photos-section.module.css'

/** The API keeps no more than this. */
const MAX_PHOTOS = 8

export function PhotosSection({ photos }: { photos: PhotoRef[] }) {
  const addPhoto = useAddSitterPhoto()
  const deletePhoto = useDeleteSitterPhoto()
  const { push } = useToast()
  const [adding, setAdding] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const room = MAX_PHOTOS - photos.length

  async function add(files: File[]) {
    setAdding(true)
    if (files.length > room) push({ title: `You can add ${room} more`, description: 'The first ones were kept.' })
    for (const file of files.slice(0, room)) {
      try {
        await addPhoto.mutateAsync(file)
      } catch (error) {
        push({
          title: 'Couldn’t add a photo',
          description: error instanceof Error ? error.message : undefined,
          tone: 'error',
        })
      }
    }
    setAdding(false)
  }

  return (
    <Section title="Photos">
      <Text tone="secondary">
        Pets in your care and the place they stay. The first photo leads your profile, and anyone can see them, so ask
        owners before you add their pet.
      </Text>
      <ul className={styles.photos}>
        {photos.map((photo, index) => (
          <li key={photo.id}>
            <Photo photo={photo} alt={`Photo ${index + 1}`} fallback={null} />
            <IconButton size="sm" label={`Delete photo ${index + 1}`} className={styles.delete} onClick={() => setDeleting(photo.id)}>
              <Trash2 size={18} />
            </IconButton>
          </li>
        ))}
        {room > 0 ? (
          <li>
            <PhotoButton tile multiple busy={adding} icon={<ImagePlus size={24} aria-hidden="true" />} onPick={(files) => void add(files)}>
              {adding ? 'Adding' : photos.length === 0 ? 'Add photos' : `Add more, up to ${room}`}
            </PhotoButton>
          </li>
        ) : null}
      </ul>
      <ConfirmDialog
        open={deleting != null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null)
        }}
        title="Delete this photo?"
        description="Owners won’t see it on your profile any more."
        confirmLabel="Delete photo"
        loading={deletePhoto.isPending}
        onConfirm={() => {
          if (!deleting) return
          deletePhoto.mutate(deleting, {
            onSettled: () => setDeleting(null),
            onError: (error) => push({ title: 'Couldn’t delete the photo', description: error.message, tone: 'error' }),
          })
        }}
      />
    </Section>
  )
}
