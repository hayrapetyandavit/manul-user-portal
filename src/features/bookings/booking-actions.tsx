import { useState } from 'react'
import type { Booking, BookingStatus } from '@/shared/types/api'
import { ApiError } from '@/shared/api/http'
import { bookingStatusLabel } from '@/shared/lib/labels'
import { Button, ConfirmDialog, useToast } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useUpdateBooking } from './api'
import { allowedStatuses, statusActionLabel, type BookingParty } from './transitions'

const tone: Partial<Record<BookingStatus, 'primary' | 'dangerQuiet' | 'secondary'>> = {
  ACCEPTED: 'primary',
  DECLINED: 'secondary',
  CANCELLED: 'dangerQuiet',
  COMPLETED: 'primary',
}

/** Neither can be undone, so both ask first. */
const confirmations: Partial<Record<BookingStatus, { title: string; description: string; keep: string }>> = {
  CANCELLED: {
    title: 'Cancel this booking?',
    description: 'This can’t be undone. A new visit needs a new request.',
    keep: 'Keep booking',
  },
  DECLINED: {
    title: 'Decline this request?',
    description: 'This can’t be undone. The owner would need to send a new request.',
    keep: 'Go back',
  },
}

export function BookingActions({ booking, party }: { booking: Booking; party: BookingParty }) {
  const updateBooking = useUpdateBooking()
  const { push } = useToast()
  const [confirming, setConfirming] = useState<BookingStatus | null>(null)
  const actions = allowedStatuses(booking, party)
  const confirmation = confirming ? confirmations[confirming] : undefined

  // Awaited rather than given callbacks: an answered request leaves the page at once, and callbacks would go with it.
  async function update(status: BookingStatus) {
    try {
      await updateBooking.mutateAsync({ id: booking.id, input: { status } })
      push({ title: `Booking ${bookingStatusLabel[status].toLowerCase()}` })
    } catch (error) {
      push({
        title: 'Couldn’t update booking',
        description: error instanceof ApiError ? error.message : undefined,
        tone: 'error',
      })
    }
  }

  if (actions.length === 0) return null

  return (
    <div className={layout.row} aria-live="polite">
      {actions.map((status) => (
        <Button
          key={status}
          variant={tone[status] ?? 'secondary'}
          loading={updateBooking.isPending && updateBooking.variables?.input.status === status}
          onClick={() => (confirmations[status] ? setConfirming(status) : void update(status))}
        >
          {statusActionLabel[status]}
        </Button>
      ))}
      {confirming && confirmation ? (
        <ConfirmDialog
          open
          onOpenChange={(open) => {
            if (!open) setConfirming(null)
          }}
          title={confirmation.title}
          description={confirmation.description}
          cancelLabel={confirmation.keep}
          confirmLabel={statusActionLabel[confirming]}
          onConfirm={() => {
            setConfirming(null)
            void update(confirming)
          }}
        />
      ) : null}
    </div>
  )
}
