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
  'EXPIRED',
] as const satisfies readonly BookingStatus[]

export const petTypeLabel: Record<PetType, string> = {
  DOG: 'Dog',
  CAT: 'Cat',
  BIRD: 'Bird',
  OTHER: 'Other',
}

/** The API charges overnight types per night and every other type once per booking. */
export function servicePriceUnit(serviceType: Pick<ServiceType, 'overnight'>) {
  return serviceType.overnight ? 'per night' : 'per booking'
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
  EXPIRED: 'Expired',
}

export function optionsFrom<T extends string>(values: readonly T[], labels: Record<T, string>) {
  return values.map((value) => ({ value, label: labels[value] }))
}
