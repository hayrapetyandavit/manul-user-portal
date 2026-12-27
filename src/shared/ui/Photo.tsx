import { useState, type ReactNode } from 'react'
import { getApiUrl } from '@/config/api'
import { cx } from '@/shared/lib/cx'
import type { PhotoRef } from '@/shared/types/api'
import styles from './Photo.module.css'

type PhotoProps = {
  photo: PhotoRef | null | undefined
  /** Empty when the text beside the photo already says what it shows. */
  alt: string
  /** Shown while there is no photo, or when it can't be loaded. */
  fallback: ReactNode
  className?: string
  /** For the main photo of a page, which should not wait. */
  eager?: boolean
}

export function Photo({ photo, alt, fallback, className, eager = false }: PhotoProps) {
  const [failedId, setFailedId] = useState<string | null>(null)
  if (!photo || photo.id === failedId) {
    return (
      <span className={cx(styles.photo, styles.empty, className)} role={alt ? 'img' : undefined} aria-label={alt || undefined}>
        {fallback}
      </span>
    )
  }
  return (
    <img
      className={cx(styles.photo, className)}
      src={`${getApiUrl()}/photos/${photo.id}`}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      onError={() => setFailedId(photo.id)}
    />
  )
}
