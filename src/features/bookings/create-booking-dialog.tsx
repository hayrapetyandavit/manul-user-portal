import { useNavigate } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import type { SitterService } from '@/shared/types/api'
import { Dialog, useToast } from '@/shared/ui'
import { CreateBookingForm } from './create-booking-form'

type CreateBookingDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  sitterProfileId: number
  services: SitterService[]
}

export function CreateBookingDialog({ open, onOpenChange, sitterProfileId, services }: CreateBookingDialogProps) {
  const navigate = useNavigate()
  const { push } = useToast()

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Request a booking"
      description="The sitter can accept or decline while the request is pending."
    >
      <CreateBookingForm
        sitterProfileId={sitterProfileId}
        services={services}
        onCreated={(booking) => {
          push({ title: 'Booking requested' })
          onOpenChange(false)
          navigate(paths.booking(booking.id))
        }}
      />
    </Dialog>
  )
}
