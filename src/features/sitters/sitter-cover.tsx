import type { SitterListing } from '@/shared/types/api'
import { Manul, Photo } from '@/shared/ui'
import styles from './sitter-cover.module.css'

const tints = [styles.green, styles.amber, styles.stone]

/** A sitter's photo. Without one, a manul looks over the edge, so the page still has a picture. */
export function SitterCover({ sitter, index = 0, className }: { sitter: SitterListing; index?: number; className?: string }) {
  const photo = sitter.sitterProfile.photos[index]
  return (
    <Photo
      photo={photo}
      alt=""
      className={className}
      fallback={
        <span className={`${styles.empty} ${tints[sitter.id % tints.length]}`}>
          <Manul width={132} />
        </span>
      }
    />
  )
}
