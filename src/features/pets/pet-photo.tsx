import { Bird, Cat, Dog, PawPrint, type LucideIcon } from 'lucide-react'
import type { Pet, PetType } from '@/shared/types/api'
import { Photo } from '@/shared/ui'

const icons: Record<PetType, LucideIcon> = { DOG: Dog, CAT: Cat, BIRD: Bird, OTHER: PawPrint }

type PetPhotoProps = {
  pet: Pick<Pet, 'name' | 'type' | 'photo'>
  className?: string
  /** Leave out next to the pet's name, which already says it. */
  alt?: string
  iconSize?: number
  eager?: boolean
}

export function PetPhoto({ pet, className, alt = '', iconSize = 26, eager }: PetPhotoProps) {
  const Icon = icons[pet.type]
  return (
    <Photo
      photo={pet.photo}
      alt={alt}
      className={className}
      eager={eager}
      fallback={<Icon size={iconSize} strokeWidth={1.6} aria-hidden="true" />}
    />
  )
}
