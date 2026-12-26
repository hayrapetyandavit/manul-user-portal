import { Check } from 'lucide-react'
import { dayLabel, firstName, timeLabel } from '@/shared/lib/format'
import type { Booking } from '@/shared/types/api'
import { shownStatus } from './booking-lists'
import styles from './booking-progress.module.css'
import type { BookingParty } from './transitions'
import { isOvernight } from './visit-words'

type Step = { title: string; detail: string; done: boolean }

function moment(date: Date) {
  return `${dayLabel(date)}, ${timeLabel(date)}`
}

/** What happened and what comes next. Declined, cancelled and expired bookings have no next step. */
export function BookingProgress({ booking, party }: { booking: Booking; party: BookingParty | null }) {
  const status = shownStatus(booking)
  if (status !== 'PENDING' && status !== 'ACCEPTED' && status !== 'COMPLETED') return null

  const now = new Date()
  const start = new Date(booking.startTime)
  const end = new Date(booking.endTime)
  const accepted = status !== 'PENDING'
  const overnight = isOvernight(booking)
  const sitting = party === 'sitter'
  const sitter = firstName(booking.sitterProfile?.user, 'the sitter')

  const steps: Step[] = [
    { title: 'Request sent', detail: moment(new Date(booking.createdAt)), done: true },
    accepted
      ? { title: 'Request accepted', detail: sitting ? 'You said yes' : `${sitter} said yes`, done: true }
      : { title: 'An answer', detail: sitting ? 'Accept or decline before the visit starts' : `From ${sitter}, before the visit starts`, done: false },
    { title: overnight ? 'Drop-off' : 'Visit starts', detail: moment(start), done: accepted && start <= now },
    { title: overnight ? 'Pick-up' : 'Visit ends', detail: moment(end), done: accepted && end <= now },
    { title: 'Leave a review', detail: status === 'COMPLETED' ? 'You can write it below' : `After the ${overnight ? 'pick-up' : 'visit'}`, done: false },
  ]
  const current = steps.findIndex((step) => !step.done)

  return (
    <ol className={styles.steps} aria-label="Progress">
      {steps.map((step, index) => (
        <li key={step.title} data-done={step.done || undefined} aria-current={index === current ? 'step' : undefined}>
          <span className={styles.mark}>{step.done ? <Check size={16} strokeWidth={2.5} aria-hidden="true" /> : null}</span>
          <span>
            <strong>{step.title}</strong>
            {step.done ? <span className="visually-hidden">, done</span> : null}
            <span className={styles.detail}>{step.detail}</span>
          </span>
        </li>
      ))}
    </ol>
  )
}
