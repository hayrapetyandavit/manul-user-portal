import type { SitterListing } from '@/shared/types/api'
import { PawHome, Photo } from '@/shared/ui'
import styles from './sitter-cover.module.css'

const tints = [styles.green, styles.amber, styles.stone]

/** A sitter's photo. Without one, a quiet paw on a tint keeps the page's shape. */
export function SitterCover({ sitter, index = 0, className }: { sitter: SitterListing; index?: number; className?: string }) {
  const photo = sitter.sitterProfile.photos[index]
  return (
    <Photo
      photo={photo}
      alt=""
      className={className}
      fallback={
        <span className={`${styles.empty} ${tints[sitter.id % tints.length]}`}>
          <PawHome width={72} />
        </span>
      }
    />
  )
}
