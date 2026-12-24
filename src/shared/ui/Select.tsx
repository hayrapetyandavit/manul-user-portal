import * as SelectPrimitive from '@radix-ui/react-select'
import { ChevronDown } from 'lucide-react'
import { cx } from '@/shared/lib/cx'
import styles from './controls.module.css'

export type SelectOption = {
  value: string
  label: string
}

type SelectProps = {
  id?: string
  name?: string
  value?: string
  onValueChange?: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  invalid?: boolean
  disabled?: boolean
}

export function Select({
  id,
  name,
  value,
  onValueChange,
  options,
  placeholder = 'Select',
  invalid,
  disabled,
}: SelectProps) {
  return (
    <SelectPrimitive.Root value={value || undefined} onValueChange={onValueChange} disabled={disabled} name={name}>
      <SelectPrimitive.Trigger
        id={id}
        className={cx(styles.control, styles.trigger, invalid && styles.invalid)}
        aria-invalid={invalid || undefined}
      >
        <SelectPrimitive.Value placeholder={<span className={styles.placeholder}>{placeholder}</span>} />
        <SelectPrimitive.Icon>
          <ChevronDown size={16} aria-hidden="true" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content className={styles.content} position="popper" sideOffset={6}>
          <SelectPrimitive.Viewport className={styles.viewport}>
            {options.map((option) => (
              <SelectPrimitive.Item key={option.value} value={option.value} className={styles.item}>
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}
