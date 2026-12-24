import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { ApiError } from '@/shared/api/http'
import { applyApiErrors } from '@/shared/lib/form-errors'
import { blankToUndefined } from '@/shared/lib/format'
import { Alert, Button, Field, Textarea, useToast } from '@/shared/ui'
import layout from '@/shared/ui/page.module.css'
import { useCreateReview } from './api'
import { RatingStars } from './rating-stars'

const reviewSchema = z.object({
  rating: z.number().int().min(1, 'Choose a rating').max(5),
  comment: z.string().max(2000, 'Keep the comment under 2000 characters'),
})

type ReviewValues = z.infer<typeof reviewSchema>

export function ReviewForm({ bookingId, subjectUserId }: { bookingId: number; subjectUserId: number }) {
  const { push } = useToast()
  const createReview = useCreateReview(subjectUserId)
  const [posted, setPosted] = useState(false)
  const form = useForm<ReviewValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 0, comment: '' },
  })

  if (posted) {
    return <Alert tone="success" title="Review posted">Thanks. It now appears on their profile.</Alert>
  }

  return (
    <form
      className={layout.form}
      onSubmit={form.handleSubmit(async (values) => {
        try {
          await createReview.mutateAsync({
            bookingId,
            rating: values.rating,
            comment: blankToUndefined(values.comment),
          })
          push({ title: 'Review posted' })
          setPosted(true)
        } catch (error) {
          if (error instanceof ApiError && error.status === 409) {
            form.setError('root', { message: 'You already reviewed this booking.' })
            return
          }
          applyApiErrors(error, form.setError, ['rating', 'comment'])
        }
      })}
    >
      {form.formState.errors.root?.message ? <Alert tone="error">{form.formState.errors.root.message}</Alert> : null}
      <Field label="Your rating" error={form.formState.errors.rating?.message}>
        <Controller
          control={form.control}
          name="rating"
          render={({ field }) => <RatingStars value={field.value} onChange={field.onChange} />}
        />
      </Field>
      <Field label="Comment" htmlFor={`review-${bookingId}`} hint="Optional. The other person won’t see your name on this review.">
        <Textarea id={`review-${bookingId}`} {...form.register('comment')} />
      </Field>
      <div>
        <Button type="submit" loading={form.formState.isSubmitting}>
          Post review
        </Button>
      </div>
    </form>
  )
}
