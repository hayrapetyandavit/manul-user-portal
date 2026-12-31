import { Check } from 'lucide-react'
import { dayLabel, timeLabel } from '@/shared/lib/format'
import type { Booking } from '@/shared/types/api'
import { shownStatus } from './booking-lists'
import styles from './booking-progress.module.css'
import { isOvernight } from './visit-words'

/** How far a booking has come. Declined, cancelled and expired ones have nowhere to go, so they show none. */
export function BookingProgress({ booking }: { booking: Booking }) {
  const status = shownStatus(booking)
  if (status !== 'PENDING' && status !== 'ACCEPTED' && status !== 'COMPLETED') return null

  const now = new Date()
  const start = new Date(booking.startTime)
  const end = new Date(booking.endTime)
  const accepted = status !== 'PENDING'
  const overnight = isOvernight(booking)
  const steps: { title: string; date?: Date; done: boolean }[] = [
    { title: 'Sent', date: new Date(booking.createdAt), done: true },
    { title: accepted ? 'Accepted' : 'Answer', done: accepted },
    { title: overnight ? 'Drop-off' : 'Start', date: start, done: accepted && start <= now },
    { title: overnight ? 'Pick-up' : 'End', date: end, done: accepted && end <= now },
  ]
  const current = steps.findIndex((step) => !step.done)

  return (
    <ol className={styles.steps} aria-label="Progress">
      {steps.map((step, index) => (
        <li key={step.title} data-done={step.done || undefined} aria-current={index === current ? 'step' : undefined}>
          <span className={styles.mark}>{step.done ? <Check size={16} strokeWidth={2.5} aria-hidden="true" /> : null}</span>
          <strong>{step.title}</strong>
          {step.done ? <span className="visually-hidden">, done</span> : null}
          {step.date ? (
            <span className={styles.detail}>
              {dayLabel(step.date)}
              <br />
              {timeLabel(step.date)}
            </span>
          ) : null}
        </li>
      ))}
    </ol>
  )
}
