import { createBrowserRouter } from 'react-router-dom'
import { AppShell } from '@/app/layouts/app-shell'
import { NotFoundPage } from '@/app/pages/not-found-page'
import { HomePage } from '@/app/router/home-page'
import { LoadAccount, RedirectIfAuthenticated, RequireAdmin, RequireAuth, RequireSitter } from '@/app/router/guards'
import {
  AccountPage,
  AuthCallbackPage,
  AvailabilityPage,
  BecomeSitterPage,
  BookingDetailPage,
  BookingsPage,
  BrowseSittersPage,
  LoginPage,
  Page,
  PetDetailPage,
  PetFormPage,
  PetsPage,
  RequestSentPage,
  ServicesPage,
  ServiceTypesPage,
  SitterProfilePage,
  SitterPublicPage,
  SitterTodayPage,
  StyleGuidePage,
} from '@/app/router/lazy-pages'
import { paths } from '@/app/router/paths'

export const router = createBrowserRouter([
  {
    element: <RedirectIfAuthenticated />,
    children: [{ path: paths.login, element: <Page><LoginPage /></Page> }],
  },
  { path: paths.callback, element: <Page><AuthCallbackPage /></Page> },
  ...(import.meta.env.DEV ? [{ path: paths.styleGuide, element: <Page><StyleGuidePage /></Page> }] : []),
  {
    element: <LoadAccount />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, element: <Page><HomePage /></Page> },
          { path: paths.sitters, element: <Page><BrowseSittersPage /></Page> },
          { path: 'sitters/:userId', element: <Page><SitterPublicPage /></Page> },
          {
            element: <RequireAuth />,
            children: [
              { path: paths.pets, element: <Page><PetsPage /></Page> },
              { path: 'pets/new', element: <Page><PetFormPage /></Page> },
              { path: 'pets/:petId', element: <Page><PetDetailPage /></Page> },
              { path: 'pets/:petId/edit', element: <Page><PetFormPage /></Page> },
              { path: paths.bookings, element: <Page><BookingsPage key="owner" /></Page> },
              { path: 'bookings/:bookingId/sent', element: <Page><RequestSentPage /></Page> },
              { path: 'bookings/:bookingId', element: <Page><BookingDetailPage /></Page> },
              { path: 'become-a-sitter', element: <Page><BecomeSitterPage /></Page> },
              { path: paths.account, element: <Page><AccountPage /></Page> },
              {
                element: <RequireAdmin />,
                children: [{ path: 'admin/service-types', element: <Page><ServiceTypesPage /></Page> }],
              },
              {
                element: <RequireSitter />,
                children: [
                  { path: 'sitter', element: <Page><SitterTodayPage /></Page> },
                  { path: 'sitter/calendar', element: <Page><BookingsPage key="sitter" party="sitter" /></Page> },
                  { path: 'sitter/bookings/:bookingId', element: <Page><BookingDetailPage /></Page> },
                  { path: 'sitter/profile', element: <Page><SitterProfilePage /></Page> },
                  { path: 'sitter/services', element: <Page><ServicesPage /></Page> },
                  { path: 'sitter/availability', element: <Page><AvailabilityPage /></Page> },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
