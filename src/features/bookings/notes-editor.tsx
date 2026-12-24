import { useState } from 'react'
import { ApiError } from '@/shared/api/http'
import { Button, Field, Text, Textarea, useToast } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useUpdateBooking } from './api'

type NotesEditorProps = {
  bookingId: number
  label: string
  value: string | null
  field: 'ownerNotes' | 'sitterNotes'
  editable: boolean
  lockedHint: string
}

export function NotesEditor({ bookingId, label, value, field, editable, lockedHint }: NotesEditorProps) {
  const [draft, setDraft] = useState(value ?? '')
  const updateBooking = useUpdateBooking()
  const { push } = useToast()

  return (
    <div className={layout.stack}>
      <Field label={label} htmlFor={`${field}-${bookingId}`}>
        <Textarea
          id={`${field}-${bookingId}`}
          value={draft}
          disabled={!editable}
          onChange={(event) => setDraft(event.target.value)}
        />
      </Field>
      {editable ? (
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
      ) : (
        <Text size="sm" tone="muted">
          {lockedHint}
        </Text>
      )}
    </div>
  )
}
