export type BookingStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'DECLINED'
  | 'CANCELLED'
  | 'COMPLETED'

export type PetType = 'DOG' | 'CAT' | 'BIRD' | 'OTHER'

export type ServiceType = 'WALKING' | 'DAYCARE' | 'HOME_VISIT' | 'OVERNIGHT'

export type PetCoat = 'SHORT' | 'MEDIUM' | 'LONG'

export type PetGeneralHealth = 'HEALTHY' | 'NORMAL' | 'NEEDS_ADDITIONAL_CARE'

export type PetTemperament =
  | 'PASSIVE'
  | 'ENERGETIC'
  | 'ASSERTIVE'
  | 'PASSIVE_AGGRESSIVE'
  | 'AGGRESSIVE'

export type PetGender = 'MALE' | 'FEMALE'

export type Pet = {
  id: number
  ownerId: number
  name: string
  type: PetType
  breed: string
  birthDate: string
  coat: PetCoat
  weightKg: string
  generalHealth: PetGeneralHealth
  temperament: PetTemperament
  gender: PetGender
  neuteredSpayed: boolean
  description: string | null
  vetName: string | null
  vetPhone: string | null
  vetAddress: string | null
  createdAt: string
  updatedAt: string
}

export type SitterService = {
  id: number
  sitterProfileId: number
  type: ServiceType
  petTypes: PetType[]
  price: string
  durationMin: number | null
  description: string | null
  createdAt: string
  updatedAt: string
}

export type SitterProfile = {
  id: number
  userId: number
  description: string | null
  experienceYears: number | null
  createdAt: string
  updatedAt: string
  sitterServices: SitterService[]
}

export type UserMe = {
  id: number
  email: string
  firstName: string | null
  lastName: string | null
  picture: string | null
  isActive: boolean
  pets: Pet[]
  sitterProfile: SitterProfile | null
}

export type PublicUser = {
  id: number
  firstName: string | null
  lastName: string | null
  picture: string | null
  sitterProfile: SitterProfile | null
}

export type SitterListing = PublicUser & {
  sitterProfile: SitterProfile
}

export type WeeklyHoursDay = {
  weekday: number
  start: string
  end: string
}

export type WeeklyHours = {
  days: WeeklyHoursDay[]
}

export type DateOverride = {
  id: number
  sitterProfileId: number
  startTime: string
  endTime: string
  isAvailable: boolean
  reason: string | null
  createdAt: string
  updatedAt: string
}

export type PublicDateOverride = {
  startTime: string
  endTime: string
  isAvailable: boolean
}

export type BusyRange = {
  startTime: string
  endTime: string
}

export type PublicAvailability = {
  weeklyHours: WeeklyHoursDay[]
  overrides: PublicDateOverride[]
  busy: BusyRange[]
}

export type BookingOwner = {
  id: number
  firstName: string | null
  lastName: string | null
  email: string
}

export type Booking = {
  id: number
  ownerId: number
  petId: number
  sitterProfileId: number | null
  sitterServiceId: number | null
  price: string
  startTime: string
  endTime: string
  status: BookingStatus
  ownerNotes: string | null
  sitterNotes: string | null
  createdAt: string
  updatedAt: string
  pet: Pet
  sitterService: SitterService | null
  owner: BookingOwner
  sitterProfile: { id: number; userId: number } | null
}

export type Review = {
  id: number
  bookingId: number
  rating: number
  comment: string | null
  createdAt: string
  updatedAt: string
}

export type ReviewsForUser = {
  reviews: Review[]
  averageRating: number | null
  reviewCount: number
}

export type CreatePetInput = {
  name: string
  type: PetType
  breed: string
  birthDate: string
  coat: PetCoat
  weightKg: number
  generalHealth: PetGeneralHealth
  temperament: PetTemperament
  gender: PetGender
  neuteredSpayed: boolean
  description?: string
  vetName?: string
  vetPhone?: string
  vetAddress?: string
}

export type UpdatePetInput = Partial<CreatePetInput>

export type CreateBookingInput = {
  petId: number
  sitterProfileId?: number
  sitterServiceId?: number
  startTime: string
  endTime: string
  ownerNotes?: string
}

export type UpdateBookingInput = {
  status?: BookingStatus
  sitterNotes?: string
  ownerNotes?: string
}

export type CreateReviewInput = {
  bookingId: number
  rating: number
  comment?: string
}

export type CreateSitterProfileInput = {
  description?: string
  experienceYears?: number
}

export type UpdateSitterProfileInput = {
  description?: string
  experienceYears?: number | null
}

export type CreateSitterServiceInput = {
  type: ServiceType
  petTypes: PetType[]
  price: number
  durationMin?: number
  description?: string
}

export type UpdateSitterServiceInput = Partial<CreateSitterServiceInput>

export type UpdateUserInput = {
  firstName?: string
  lastName?: string
}
