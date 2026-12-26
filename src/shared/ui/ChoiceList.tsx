import { useId, type ReactNode } from 'react'
import { cx } from '@/shared/lib/cx'
import styles from './ChoiceList.module.css'

export type Choice = {
  value: string
  label: ReactNode
  disabled?: boolean
}

type ChoiceListProps = {
  /** Names the group for screen readers. */
  label: string
  options: Choice[]
  value: string
  onChange: (value: string) => void
  /** chips wrap, segments share one track, grid lines up in columns, cards stack. */
  look?: 'chips' | 'segments' | 'grid' | 'cards'
  /** Lists that share a name act as one choice, such as times split by part of day. */
  name?: string
}

/** Pick one. Real radio buttons underneath, so arrow keys and screen readers work as usual. */
export function ChoiceList({ label, options, value, onChange, look = 'chips', name }: ChoiceListProps) {
  const id = useId()
  return (
    <div className={cx(styles.list, styles[look])} role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <label key={option.value} className={styles.option}>
          <input
            type="radio"
            className={styles.input}
            name={name ?? id}
            value={option.value}
            checked={option.value === value}
            disabled={option.disabled}
            onChange={() => onChange(option.value)}
          />
          <span className={styles.face}>{option.label}</span>
        </label>
      ))}
    </div>
  )
}
