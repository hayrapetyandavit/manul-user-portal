import * as AvatarPrimitive from '@radix-ui/react-avatar'
import { cx } from '@/shared/lib/cx'
import styles from './Avatar.module.css'

type AvatarProps = {
  src?: string | null
  alt: string
  fallback: string
  size?: 'sm' | 'md' | 'lg'
  tone?: 'green' | 'amber'
}

export function Avatar({ src, alt, fallback, size = 'md', tone = 'green' }: AvatarProps) {
  return (
    <AvatarPrimitive.Root
      aria-hidden={alt === '' || undefined}
      className={cx(styles.root, styles[size], tone === 'amber' && styles.amber)}
    >
      {src ? <AvatarPrimitive.Image className={styles.image} src={src} alt={alt} /> : null}
      <AvatarPrimitive.Fallback className={styles.fallback} delayMs={src ? 300 : 0}>
        {fallback}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  )
}
