import { useId, type ReactNode } from 'react'
import { cx } from '@/shared/lib/cx'
import buttonStyles from './Button.module.css'
import styles from './PhotoButton.module.css'

type PhotoButtonProps = {
  children: ReactNode
  icon?: ReactNode
  onPick: (files: File[]) => void
  busy?: boolean
  multiple?: boolean
  /** A large tile for a grid of photos, instead of a button. */
  tile?: boolean
}

/** Opens the photo picker, or the camera roll on a phone. */
export function PhotoButton({ children, icon, onPick, busy = false, multiple = false, tile = false }: PhotoButtonProps) {
  const id = useId()
  return (
    <span className={cx(styles.wrap, tile && styles.tileWrap)}>
      <input
        id={id}
        type="file"
        accept="image/*"
        className={styles.input}
        multiple={multiple}
        disabled={busy}
        onChange={(event) => {
          const files = [...(event.target.files ?? [])]
          // Lets the same file be picked again after an error.
          event.target.value = ''
          if (files.length > 0) onPick(files)
        }}
      />
      <label
        htmlFor={id}
        className={tile ? styles.tile : cx(buttonStyles.btn, buttonStyles.secondary, buttonStyles.sm)}
        aria-busy={busy || undefined}
      >
        {busy ? <span className={buttonStyles.spinner} aria-hidden="true" /> : icon}
        {children}
      </label>
    </span>
  )
}
