import type { ReactNode } from 'react'
import * as TabsPrimitive from '@radix-ui/react-tabs'
import styles from './layout.module.css'

type TabItem = {
  value: string
  label: string
}

type TabsProps = {
  value: string
  onValueChange: (value: string) => void
  items: TabItem[]
  label: string
  children?: ReactNode
}

export function Tabs({ value, onValueChange, items, label, children }: TabsProps) {
  return (
    <TabsPrimitive.Root value={value} onValueChange={onValueChange}>
      <TabsPrimitive.List className={styles.tabs} aria-label={label}>
        {items.map((item) => (
          <TabsPrimitive.Trigger key={item.value} className={styles.trigger} value={item.value}>
            {item.label}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
      <TabsPrimitive.Content value={value} className={styles.tabContent}>
        {children}
      </TabsPrimitive.Content>
    </TabsPrimitive.Root>
  )
}
