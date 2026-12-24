import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import { Check } from 'lucide-react'
import styles from './Checkbox.module.css'

type CheckboxProps = {
  id?: string
  label: string
  hint?: string
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
}

export function Checkbox({ id, label, hint, checked, onCheckedChange, disabled }: CheckboxProps) {
  return (
    <label className={styles.row} htmlFor={id}>
      <CheckboxPrimitive.Root
        id={id}
        className={styles.box}
        checked={checked}
        disabled={disabled}
        onCheckedChange={(next) => onCheckedChange?.(next === true)}
      >
        <CheckboxPrimitive.Indicator>
          <Check size={14} aria-hidden="true" />
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
      <span className={styles.copy}>
        <span className={styles.label}>{label}</span>
        {hint ? <span className={styles.hint}>{hint}</span> : null}
      </span>
    </label>
  )
}
