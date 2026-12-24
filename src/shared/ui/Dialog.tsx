import type { ReactNode } from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { Heading } from './Heading'
import { IconButton } from './IconButton'
import { Text } from './Text'
import styles from './Dialog.module.css'

type DialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  children: ReactNode
}

export function Dialog({ open, onOpenChange, title, description, children }: DialogProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className={styles.overlay} />
        <DialogPrimitive.Content
          className={styles.content}
          onInteractOutside={(event) => {
            const target = event.target
            if (
              target instanceof Element &&
              target.closest('[data-radix-select-content], [data-radix-popper-content-wrapper]')
            ) {
              event.preventDefault()
            }
          }}
        >
          <div className={styles.header}>
            <div>
              <DialogPrimitive.Title asChild>
                <Heading level={2} className={styles.title}>
                  {title}
                </Heading>
              </DialogPrimitive.Title>
              {description ? (
                <DialogPrimitive.Description asChild>
                  <Text size="sm" tone="secondary" className={styles.description}>
                    {description}
                  </Text>
                </DialogPrimitive.Description>
              ) : (
                <DialogPrimitive.Description className="visually-hidden">
                  {title}
                </DialogPrimitive.Description>
              )}
            </div>
            <DialogPrimitive.Close asChild>
              <IconButton label="Close">
                <X size={18} />
              </IconButton>
            </DialogPrimitive.Close>
          </div>
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

export function DialogActions({ children }: { children: ReactNode }) {
  return <div className={styles.actions}>{children}</div>
}
