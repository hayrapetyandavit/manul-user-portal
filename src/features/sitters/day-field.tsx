import { useState } from 'react'
import { at } from '@/features/availability/free-times'
import { dayLabel } from '@/shared/lib/format'
import styles from './search-bar.module.css'

type DayFieldProps = {
  id: string
  value: string
  onChange: (value: string) => void
  min: string
  max: string
  placeholder: string
  disabled?: boolean
}

/** A date that reads 'Mon, Jan 11'. While it has focus, the browser's own field shows for typing. */
export function DayField({ id, value, onChange, min, max, placeholder, disabled }: DayFieldProps) {
  const [editing, setEditing] = useState(false)
  const date = value ? at(value, '12:00') : null
  return (
    <span className={styles.day}>
      <input
        id={id}
        type="date"
        className={styles.control}
        data-quiet={!editing || undefined}
        value={value}
        min={min}
        max={max}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        onFocus={() => setEditing(true)}
        onBlur={() => setEditing(false)}
        onClick={(event) => {
          try {
            event.currentTarget.showPicker()
          } catch {
            // Some browsers only open the picker from their own icon.
          }
        }}
      />
      {editing ? null : (
        <span className={styles.dayText} data-empty={!date || undefined} aria-hidden="true">
          {date ? dayLabel(date) : placeholder}
        </span>
      )}
    </span>
  )
}
