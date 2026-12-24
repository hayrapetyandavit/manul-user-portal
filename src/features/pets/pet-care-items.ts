import { petAge } from '@/shared/lib/format'
import { coatLabel, genderLabel, healthLabel, temperamentLabel } from '@/shared/lib/labels'
import type { Pet } from '@/shared/types/api'

/** What a sitter needs to know. Owners see the same list on the pet's page. */
export function petCareItems(pet: Pet) {
  return [
    { label: 'Age', value: petAge(pet.birthDate) },
    { label: 'Gender', value: genderLabel[pet.gender] },
    { label: 'Coat', value: coatLabel[pet.coat] },
    { label: 'Weight', value: `${Number(pet.weightKg)} kg` },
    { label: 'Health', value: healthLabel[pet.generalHealth] },
    { label: 'Temperament', value: temperamentLabel[pet.temperament] },
    { label: 'Neutered or spayed', value: pet.neuteredSpayed ? 'Yes' : 'No' },
    { label: 'About', value: pet.description || '—' },
    { label: 'Vet', value: [pet.vetName, pet.vetPhone, pet.vetAddress].filter(Boolean).join(' · ') || '—' },
  ]
}
