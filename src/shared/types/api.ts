export type BookingStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'DECLINED'
  | 'CANCELLED'
  | 'COMPLETED'
  | 'EXPIRED'

export type PetType = 'DOG' | 'CAT' | 'BIRD' | 'OTHER'

export type UserRole = 'USER' | 'ADMIN'

/** Managed by administrators. Inactive types can’t be offered or booked. */
export type ServiceType = {
  code: string
  name: string
  description: string | null
  /** Charged per night, and ignores weekly hours. */
  overnight: boolean
  isActive: boolean
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export type PetCoat = 'SHORT' | 'MEDIUM' | 'LONG'

export type PetGeneralHealth = 'HEALTHY' | 'NORMAL' | 'NEEDS_ADDITIONAL_CARE'

export type PetTemperament =
  | 'PASSIVE'
  | 'ENERGETIC'
  | 'ASSERTIVE'
  | 'PASSIVE_AGGRESSIVE'
  | 'AGGRESSIVE'

export type PetGender = 'MALE' | 'FEMALE'

/** Load it from `/photos/:id`. */
export type PhotoRef = { id: string }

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
  photo: PhotoRef | null
  createdAt: string
  updatedAt: string
}

export type SitterService = {
  id: number
  sitterProfileId: number
  /** ServiceType code. */
  type: string
  serviceType: ServiceType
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
  timezone: string
  city: string | null
  givesMedication: boolean
  photos: PhotoRef[]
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
  role: UserRole
  isActive: boolean
  pets: Pet[]
  sitterProfile: SitterProfile | null
}

/** What anyone can see, signed in or not. */
export type SitterListing = {
  id: number
  firstName: string | null
  /** An initial. Full surnames are for people who have a booking together. */
  lastName: string | null
  picture: string | null
  /** With visit times in the search, only the services that can take the visit. */
  sitterProfile: SitterProfile
  averageRating: number | null
  reviewCount: number
  latestComment: string | null
  completedVisits: number
  /** Owners with more than one finished visit. */
  repeatOwners: number
}

export type VisitTimes = {
  startTime: string
  endTime: string
}

export type SitterSearch = Partial<VisitTimes> & {
  city?: string
}

/** Minutes since midnight in the sitter's timezone. weekday is ISO (Monday = 1, Sunday = 7). */
export type WeeklyWindow = {
  weekday: number
  startMinute: number
  endMinute: number
}

export type WeeklyHours = {
  timezone: string
  windows: WeeklyWindow[]
}

export type DateOverrideType = 'BLOCK' | 'OPEN'

export type DateOverride = {
  id: number
  sitterProfileId: number
  startTime: string
  endTime: string
  type: DateOverrideType
  createdAt: string
  updatedAt: string
}

export type CreateDateOverrideInput = {
  startTime: string
  endTime: string
  type: DateOverrideType
}

export type AvailableInterval = {
  startTime: string
  endTime: string
}

export type PublicAvailability = {
  timezone: string
  intervals: AvailableInterval[]
}

export type BookingOwner = {
  id: number
  firstName: string | null
  lastName: string | null
  picture: string | null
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
  sitterProfile: {
    id: number
    userId: number
    user: { firstName: string | null; lastName: string | null; picture: string | null }
  } | null
}

export type Review = {
  id: number
  bookingId: number
  rating: number
  comment: string | null
  pet: { name: string; breed: string }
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
  timezone: string
  city?: string
  givesMedication?: boolean
}

export type UpdateSitterProfileInput = {
  description?: string
  experienceYears?: number | null
  timezone?: string
  city?: string | null
  givesMedication?: boolean
}

export type CreateSitterServiceInput = {
  type: string
  petTypes: PetType[]
  price: number
  durationMin?: number
  description?: string
}

export type CreateServiceTypeInput = Pick<ServiceType, 'code' | 'name' | 'description' | 'overnight' | 'sortOrder'>

export type UpdateServiceTypeInput = Partial<Pick<ServiceType, 'name' | 'description' | 'sortOrder' | 'isActive'>>

export type UpdateSitterServiceInput = Partial<CreateSitterServiceInput>

export type UpdateUserInput = {
  firstName?: string
  lastName?: string
}
