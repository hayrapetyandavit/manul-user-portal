import { useNavigate } from 'react-router-dom'
import { paths } from '@/app/router/paths'
import { useDocumentTitle } from '@/shared/hooks/use-document-title'
import { PageHeader, useToast } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { CreateBookingForm } from './create-booking-form'

export function NewBookingPage() {
  const navigate = useNavigate()
  const { push } = useToast()
  useDocumentTitle('Open request')

  return (
    <div className={`${layout.stack} ${layout.narrow}`}>
      <PageHeader
        title="Open request"
        description="Save a time window without choosing a sitter. To get a response, book someone from the sitter list."
      />
      <CreateBookingForm
        onCreated={(booking) => {
          push({ title: 'Request saved' })
          navigate(paths.booking(booking.id))
        }}
      />
    </div>
  )
}
