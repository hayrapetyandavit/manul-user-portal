import type {
  BookingStatus,
  PetCoat,
  PetGender,
  PetGeneralHealth,
  PetTemperament,
  PetType,
  ServiceType,
} from '@/shared/types/api'

export const PET_TYPES = ['DOG', 'CAT', 'BIRD', 'OTHER'] as const satisfies readonly PetType[]
export const SERVICE_TYPES = [
  'WALKING',
  'DAYCARE',
  'HOME_VISIT',
  'OVERNIGHT',
] as const satisfies readonly ServiceType[]
export const PET_COATS = ['SHORT', 'MEDIUM', 'LONG'] as const satisfies readonly PetCoat[]
export const PET_HEALTH = [
  'HEALTHY',
  'NORMAL',
  'NEEDS_ADDITIONAL_CARE',
] as const satisfies readonly PetGeneralHealth[]
export const PET_TEMPERAMENTS = [
  'PASSIVE',
  'ENERGETIC',
  'ASSERTIVE',
  'PASSIVE_AGGRESSIVE',
  'AGGRESSIVE',
] as const satisfies readonly PetTemperament[]
export const PET_GENDERS = ['MALE', 'FEMALE'] as const satisfies readonly PetGender[]
export const BOOKING_STATUSES = [
  'PENDING',
  'ACCEPTED',
  'DECLINED',
  'CANCELLED',
  'COMPLETED',
] as const satisfies readonly BookingStatus[]

export const petTypeLabel: Record<PetType, string> = {
  DOG: 'Dog',
  CAT: 'Cat',
  BIRD: 'Bird',
  OTHER: 'Other',
}

export const serviceTypeLabel: Record<ServiceType, string> = {
  WALKING: 'Walking',
  DAYCARE: 'Daycare',
  HOME_VISIT: 'Home visit',
  OVERNIGHT: 'Overnight',
}

export const serviceTypeHint: Record<ServiceType, string> = {
  WALKING: 'A walk outside the home',
  DAYCARE: 'Daytime care at the sitter’s place',
  HOME_VISIT: 'A drop-in visit at the owner’s home',
  OVERNIGHT: 'Overnight stay, up to a week',
}

/** OVERNIGHT is charged per night. The API charges every other service once per booking. */
export const servicePriceUnit: Record<ServiceType, string> = {
  WALKING: 'per walk',
  DAYCARE: 'per booking',
  HOME_VISIT: 'per visit',
  OVERNIGHT: 'per night',
}

export const coatLabel: Record<PetCoat, string> = {
  SHORT: 'Short',
  MEDIUM: 'Medium',
  LONG: 'Long',
}

export const healthLabel: Record<PetGeneralHealth, string> = {
  HEALTHY: 'Healthy',
  NORMAL: 'Normal',
  NEEDS_ADDITIONAL_CARE: 'Needs extra care',
}

export const temperamentLabel: Record<PetTemperament, string> = {
  PASSIVE: 'Passive',
  ENERGETIC: 'Energetic',
  ASSERTIVE: 'Assertive',
  PASSIVE_AGGRESSIVE: 'Passive-aggressive',
  AGGRESSIVE: 'Aggressive',
}

export const genderLabel: Record<PetGender, string> = {
  MALE: 'Male',
  FEMALE: 'Female',
}

export const bookingStatusLabel: Record<BookingStatus, string> = {
  PENDING: 'Pending',
  ACCEPTED: 'Accepted',
  DECLINED: 'Declined',
  CANCELLED: 'Cancelled',
  COMPLETED: 'Completed',
}

export function optionsFrom<T extends string>(values: readonly T[], labels: Record<T, string>) {
  return values.map((value) => ({ value, label: labels[value] }))
}
