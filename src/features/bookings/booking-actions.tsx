import type { Booking, BookingStatus } from '@/shared/types/api'
import { ApiError } from '@/shared/api/http'
import { Button, useToast } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useUpdateBooking } from './api'
import { allowedStatuses, statusActionLabel, type BookingParty } from './transitions'

const tone: Partial<Record<BookingStatus, 'primary' | 'danger' | 'secondary'>> = {
  ACCEPTED: 'primary',
  DECLINED: 'secondary',
  CANCELLED: 'danger',
  COMPLETED: 'primary',
}

export function BookingActions({ booking, party }: { booking: Booking; party: BookingParty }) {
  const updateBooking = useUpdateBooking()
  const { push } = useToast()
  const actions = allowedStatuses(booking, party)

  if (actions.length === 0) return null

  return (
    <div className={layout.row} aria-live="polite">
      {actions.map((status) => (
        <Button
          key={status}
          variant={tone[status] ?? 'secondary'}
          loading={updateBooking.isPending && updateBooking.variables?.input.status === status}
          onClick={() => {
            updateBooking.mutate(
              { id: booking.id, input: { status } },
              {
                onSuccess: () => push({ title: `Booking ${statusActionLabel[status].toLowerCase()}` }),
                onError: (error) =>
                  push({
                    title: 'Couldn’t update booking',
                    description: error instanceof ApiError ? error.message : undefined,
                    tone: 'error',
                  }),
              },
            )
          }}
        >
          {statusActionLabel[status]}
        </Button>
      ))}
    </div>
  )
}
