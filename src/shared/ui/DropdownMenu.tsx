import type { ReactNode } from 'react'
import * as Dropdown from '@radix-ui/react-dropdown-menu'
import { cx } from '@/shared/lib/cx'
import styles from './DropdownMenu.module.css'

type MenuItem = {
  id: string
  label: string
  icon?: ReactNode
  tone?: 'default' | 'danger'
  onSelect: () => void
}

type DropdownMenuProps = {
  trigger: ReactNode
  label?: string
  items: MenuItem[]
}

export function DropdownMenu({ trigger, label, items }: DropdownMenuProps) {
  return (
    <Dropdown.Root>
      <Dropdown.Trigger asChild>{trigger}</Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content className={styles.content} align="end" sideOffset={8}>
          {label ? <Dropdown.Label className={styles.label}>{label}</Dropdown.Label> : null}
          {label ? <Dropdown.Separator className={styles.separator} /> : null}
          {items.map((item) => (
            <Dropdown.Item
              key={item.id}
              className={cx(styles.item, item.tone === 'danger' && styles.danger)}
              onSelect={item.onSelect}
            >
              {item.icon}
              {item.label}
            </Dropdown.Item>
          ))}
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  )
}
