import { useState } from 'react'
import { ApiError } from '@/shared/api/http'
import { Button, Card, Field, Heading, Text, Textarea, useToast } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useUpdateBooking } from './api'

type NotesEditorProps = {
  bookingId: number
  label: string
  value: string | null
  field: 'ownerNotes' | 'sitterNotes'
  editable: boolean
}

export function NotesEditor({ bookingId, label, value, field, editable }: NotesEditorProps) {
  const [draft, setDraft] = useState(value ?? '')
  const updateBooking = useUpdateBooking()
  const { push } = useToast()

  if (!editable) {
    if (!value) return null
    return (
      <Card className={layout.tight}>
        <Heading level={3}>{label}</Heading>
        <Text>{value}</Text>
      </Card>
    )
  }

  return (
    <div className={layout.tight}>
      <Field label={label} htmlFor={`${field}-${bookingId}`}>
        <Textarea id={`${field}-${bookingId}`} value={draft} onChange={(event) => setDraft(event.target.value)} />
      </Field>
      {draft !== (value ?? '') ? (
        <div>
          <Button
            size="sm"
            variant="secondary"
            loading={updateBooking.isPending}
            onClick={() => {
              updateBooking.mutate(
                { id: bookingId, input: { [field]: draft } },
                {
                  onSuccess: () => push({ title: 'Notes saved' }),
                  onError: (error) =>
                    push({
                      title: 'Couldn’t save notes',
                      description: error instanceof ApiError ? error.message : undefined,
                      tone: 'error',
                    }),
                },
              )
            }}
          >
            Save notes
          </Button>
        </div>
      ) : null}
    </div>
  )
}
