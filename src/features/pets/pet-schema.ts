import type { DefaultValues, Path } from 'react-hook-form'
import { z } from 'zod'

export const petSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100, 'Keep the name under 100 characters'),
  type: z.enum(['DOG', 'CAT', 'BIRD', 'OTHER'], { error: 'Choose a pet type' }),
  breed: z.string().trim().min(1, 'Breed is required').max(100, 'Keep the breed under 100 characters'),
  birthDate: z
    .string()
    .min(1, 'Birth date is required')
    .refine((value) => !(new Date(value) > new Date()), 'Birth date cannot be in the future'),
  coat: z.enum(['SHORT', 'MEDIUM', 'LONG'], { error: 'Choose a coat' }),
  weightKg: z
    .string()
    .trim()
    .min(1, 'Weight is required')
    .refine((value) => /^\d+(\.\d{1,2})?$/.test(value), 'Use a number with up to 2 decimal places'),
  generalHealth: z.enum(['HEALTHY', 'NORMAL', 'NEEDS_ADDITIONAL_CARE'], { error: 'Choose general health' }),
  temperament: z.enum(
    ['PASSIVE', 'ENERGETIC', 'ASSERTIVE', 'PASSIVE_AGGRESSIVE', 'AGGRESSIVE'],
    { error: 'Choose a temperament' },
  ),
  gender: z.enum(['MALE', 'FEMALE'], { error: 'Choose a gender' }),
  neuteredSpayed: z.boolean({ error: 'Choose yes or no' }),
  description: z.string().max(2000, 'Keep the description under 2000 characters'),
  vetName: z.string().max(200, 'Keep the vet name under 200 characters'),
  vetPhone: z.string().max(50, 'Keep the phone under 50 characters'),
  vetAddress: z.string().max(500, 'Keep the address under 500 characters'),
})

export type PetFormValues = z.infer<typeof petSchema>

/** What each step asks for. A step can't be left until its own fields are fine. */
export const petSteps: { title: string; fields: Path<PetFormValues>[] }[] = [
  { title: 'Basics', fields: ['name', 'type', 'breed', 'birthDate', 'gender'] },
  { title: 'Health', fields: ['weightKg', 'coat', 'neuteredSpayed', 'generalHealth', 'temperament'] },
  { title: 'Good to know', fields: ['description', 'vetName', 'vetPhone', 'vetAddress'] },
]

/** Choices start empty: a sitter relies on them, so nobody should send one they didn't make. */
export const emptyPetForm: DefaultValues<PetFormValues> = {
  name: '',
  breed: '',
  birthDate: '',
  weightKg: '',
  description: '',
  vetName: '',
  vetPhone: '',
  vetAddress: '',
}
