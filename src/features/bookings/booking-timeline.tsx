import type { BookingStatus } from '@/shared/types/api'
import { bookingStatusLabel } from '@/shared/lib/labels'
import styles from './bookings.module.css'

const happyPath: BookingStatus[] = ['PENDING', 'ACCEPTED', 'COMPLETED']

export function BookingTimeline({ status }: { status: BookingStatus }) {
  if (status === 'DECLINED' || status === 'CANCELLED') {
    return (
      <ol className={styles.timeline} aria-label="Booking progress">
        <li className={styles.step} data-state="done">
          Requested
        </li>
        <li className={styles.step} data-state="bad">
          {bookingStatusLabel[status]}
        </li>
      </ol>
    )
  }

  const currentIndex = happyPath.indexOf(status)
  return (
    <ol className={styles.timeline} aria-label="Booking progress">
      {happyPath.map((step, index) => (
        <li
          key={step}
          className={styles.step}
          data-state={index < currentIndex ? 'done' : index === currentIndex ? 'current' : 'upcoming'}
          aria-current={index === currentIndex ? 'step' : undefined}
        >
          {bookingStatusLabel[step]}
        </li>
      ))}
    </ol>
  )
}
