import { z } from 'zod'

export function createBookingSchema(requireService: boolean) {
  return z
    .object({
      petId: z.string().min(1, 'Choose a pet'),
      sitterServiceId: z.string().optional(),
      startTime: z.string().min(1, 'Choose a start'),
      endTime: z.string().min(1, 'Choose an end'),
      ownerNotes: z.string(),
    })
    .superRefine((value, ctx) => {
      if (requireService && !value.sitterServiceId) {
        ctx.addIssue({ code: 'custom', path: ['sitterServiceId'], message: 'Choose a service' })
      }

      const start = new Date(value.startTime)
      const end = new Date(value.endTime)
      if (Number.isNaN(start.getTime())) {
        ctx.addIssue({ code: 'custom', path: ['startTime'], message: 'Enter a valid start' })
        return
      }

      const now = new Date()
      const maxStart = new Date(now)
      maxStart.setMonth(maxStart.getMonth() + 6)
      if (start < now) {
        ctx.addIssue({ code: 'custom', path: ['startTime'], message: 'Start must be in the future' })
      }
      if (start > maxStart) {
        ctx.addIssue({ code: 'custom', path: ['startTime'], message: 'Start must be within 6 months' })
      }

      if (Number.isNaN(end.getTime()) || end <= start) {
        ctx.addIssue({ code: 'custom', path: ['endTime'], message: 'End must be after the start' })
        return
      }

      const maxEnd = new Date(start)
      maxEnd.setDate(maxEnd.getDate() + 7)
      if (end > maxEnd) {
        ctx.addIssue({ code: 'custom', path: ['endTime'], message: 'A booking can last at most 7 days' })
      }
    })
}

export type BookingFormValues = z.infer<ReturnType<typeof createBookingSchema>>
