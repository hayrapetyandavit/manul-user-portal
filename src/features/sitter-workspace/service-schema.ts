import { z } from 'zod'
import { isTimeZone } from '@/shared/lib/time-zone'

export const serviceSchema = z.object({
  type: z.enum(['WALKING', 'DAYCARE', 'HOME_VISIT', 'OVERNIGHT'], { error: 'Choose a service' }),
  petTypes: z.array(z.enum(['DOG', 'CAT', 'BIRD', 'OTHER'])).min(1, 'Choose at least one pet type'),
  price: z
    .string()
    .trim()
    .min(1, 'Price is required')
    .refine((value) => /^\d+(\.\d{1,2})?$/.test(value) && Number(value) > 0, 'Enter a price greater than 0'),
  durationMin: z
    .string()
    .refine((value) => value.trim() === '' || (Number.isInteger(Number(value)) && Number(value) >= 15), 'Use at least 15 minutes'),
  description: z.string().max(500, 'Keep the description under 500 characters'),
})

export type ServiceFormValues = z.infer<typeof serviceSchema>

export const profileSchema = z.object({
  description: z.string(),
  experienceYears: z
    .string()
    .refine((value) => value.trim() === '' || /^\d+$/.test(value.trim()), 'Use a whole number of years'),
  city: z.string().trim().max(100, 'Keep the city under 100 characters'),
  timezone: z.string().trim().refine(isTimeZone, 'Choose a timezone from the list'),
})

export type ProfileFormValues = z.infer<typeof profileSchema>
