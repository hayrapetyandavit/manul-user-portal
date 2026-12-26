import { lazy, Suspense, type ReactNode } from 'react'
import { Spinner } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'

export const LoginPage = lazy(() => import('@/features/auth/login-page').then((m) => ({ default: m.LoginPage })))
export const AuthCallbackPage = lazy(() =>
  import('@/features/auth/auth-callback-page').then((m) => ({ default: m.AuthCallbackPage })),
)
export const PublicHomePage = lazy(() =>
  import('@/features/public-home/public-home-page').then((m) => ({ default: m.PublicHomePage })),
)
export const DashboardPage = lazy(() =>
  import('@/features/dashboard/dashboard-page').then((m) => ({ default: m.DashboardPage })),
)
export const PetsPage = lazy(() => import('@/features/pets/pets-page').then((m) => ({ default: m.PetsPage })))
export const PetFormPage = lazy(() => import('@/features/pets/pet-form-page').then((m) => ({ default: m.PetFormPage })))
export const PetDetailPage = lazy(() =>
  import('@/features/pets/pet-detail-page').then((m) => ({ default: m.PetDetailPage })),
)
export const BrowseSittersPage = lazy(() =>
  import('@/features/sitters/browse-sitters-page').then((m) => ({ default: m.BrowseSittersPage })),
)
export const SitterPublicPage = lazy(() =>
  import('@/features/sitters/sitter-public-page').then((m) => ({ default: m.SitterPublicPage })),
)
export const BookingsPage = lazy(() => import('@/features/bookings/bookings-page').then((m) => ({ default: m.BookingsPage })))
export const RequestSentPage = lazy(() =>
  import('@/features/bookings/request-sent-page').then((m) => ({ default: m.RequestSentPage })),
)
export const BookingDetailPage = lazy(() =>
  import('@/features/bookings/booking-detail-page').then((m) => ({ default: m.BookingDetailPage })),
)
export const BecomeSitterPage = lazy(() =>
  import('@/features/sitter-workspace/become-sitter-page').then((m) => ({ default: m.BecomeSitterPage })),
)
export const SitterTodayPage = lazy(() =>
  import('@/features/sitter-workspace/today-page').then((m) => ({ default: m.SitterTodayPage })),
)
export const SitterProfilePage = lazy(() =>
  import('@/features/sitter-workspace/sitter-profile-page').then((m) => ({ default: m.SitterProfilePage })),
)
export const ServicesPage = lazy(() =>
  import('@/features/sitter-workspace/services-page').then((m) => ({ default: m.ServicesPage })),
)
export const AvailabilityPage = lazy(() =>
  import('@/features/sitter-workspace/availability-page').then((m) => ({ default: m.AvailabilityPage })),
)
export const ServiceTypesPage = lazy(() =>
  import('@/features/service-types/service-types-page').then((m) => ({ default: m.ServiceTypesPage })),
)
export const AccountPage = lazy(() => import('@/features/account/account-page').then((m) => ({ default: m.AccountPage })))
export const StyleGuidePage = lazy(() =>
  import('@/app/pages/style-guide-page').then((m) => ({ default: m.StyleGuidePage })),
)

export function Page({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className={layout.screen}>
          <Spinner label="Loading page" />
        </div>
      }
    >
      {children}
    </Suspense>
  )
}
